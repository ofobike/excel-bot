/**
 * HTTP请求工具类 - Axios版本
 * 基于Axios封装的HTTP请求工具，提供统一的API调用接口
 * 支持请求/响应拦截器、错误处理、文件上传下载等功能
 *
 * 主要功能：
 * - 自动处理请求/响应数据格式
 * - 统一的错误处理机制
 * - 支持文件上传和下载
 * - 请求取消功能
 * - 请求进度监控
 *
 * @author 系统自动生成
 * @version 1.0.0
 */

import axios from 'axios'
import config from '@/config'

// 前端用户标识（uid 上下文）在 localStorage 中的存储键
const AGENT_UID_KEY = 'agent_uid'
// localStorage 不可用时的内存兜底 uid
let fallbackAgentUid = ''

/**
 * 生成新的前端 uid，形如 u + 时间戳(36进制) + 随机串
 * @returns {string}
 */
export function generateAgentUid() {
  const random = Math.random().toString(36).slice(2, 10)
  return `u${Date.now().toString(36)}${random}`
}

/**
 * 读取 localStorage 中的 agent_uid；不存在则生成并保存
 * @returns {string} 当前 uid
 */
export function ensureAgentUid() {
  try {
    const existing = localStorage.getItem(AGENT_UID_KEY)
    if (existing) {
      return existing
    }
    const uid = generateAgentUid()
    localStorage.setItem(AGENT_UID_KEY, uid)
    return uid
  } catch (e) {
    // localStorage 不可用时退化为内存 uid，保证所有请求仍能携带同一个 X-User-Id
    if (!fallbackAgentUid) {
      fallbackAgentUid = generateAgentUid()
    }
    return fallbackAgentUid
  }
}

/**
 * HTTP请求类
 * 封装了所有HTTP请求相关的方法和配置
 */
class Request {
  /**
   * 构造函数
   * 初始化Axios实例和基础配置
   */
  constructor() {
    // 创建axios实例，设置基础配置
    this.instance = axios.create({
      // API基础URL，从配置文件读取
      baseURL: config.API_BASE,
      // 请求超时时间（毫秒）
      timeout: config.timeout,
      // 默认请求头
      headers: {
        'Content-Type': 'application/json',
      }
    })

    // 设置请求和响应拦截器
    this.setupInterceptors()
  }

  /**
   * 设置拦截器
   * 用于在请求发送前和响应返回后进行统一处理
   */
  setupInterceptors() {
    // 请求拦截器 - 在请求发送前执行
    this.instance.interceptors.request.use(
      /**
       * 请求成功处理函数
       * @param {Object} config - 请求配置对象
       * @returns {Object} 修改后的请求配置
       */
      (config) => {
        // 从本地存储获取认证token
        const token = localStorage.getItem('authToken')
        // 如果存在token，添加到请求头中
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // 统一携带前端 uid（X-User-Id），若调用方已显式指定则不覆盖
        if (!config.headers) {
          config.headers = {}
        }
        const hasUserIdHeader = typeof config.headers.get === 'function'
          ? config.headers.get('X-User-Id') !== undefined && config.headers.get('X-User-Id') !== null
          : config.headers['X-User-Id'] !== undefined && config.headers['X-User-Id'] !== null
        if (!hasUserIdHeader) {
          config.headers['X-User-Id'] = ensureAgentUid()
        }

        // 开发环境下打印请求日志
        console.log(`🚀 发起请求: ${config.method?.toUpperCase()} ${config.url}`)

        return config
      },
      /**
       * 请求错误处理函数
       * @param {Error} error - 错误对象
       * @returns {Promise} 拒绝的Promise
       */
      (error) => {
        console.error('❌ 请求拦截器错误:', error)
        return Promise.reject(error)
      }
    )

    // 响应拦截器 - 在响应返回后执行
    this.instance.interceptors.response.use(
      /**
       * 响应成功处理函数
       * @param {Object} response - 响应对象
       * @returns {Object} 响应数据（去除axios包装）
       */
      (response) => {
        // 开发环境下打印成功日志
        console.log('✅ 请求成功:', response.config.url)

        // 对于下载请求，返回完整响应对象，因为需要headers信息
        if (response.config.responseType === 'blob') {
          return response
        }

        // 其他请求直接返回数据部分，去除axios的响应包装
        return response.data
      },
      /**
       * 响应错误处理函数
       * @param {Error} error - 错误对象
       * @returns {Promise} 拒绝的Promise
       */
      (error) => {
        console.error('❌ 请求失败:', error.message)

        // 调用统一错误处理方法
        this.handleError(error)
        return Promise.reject(error)
      }
    )
  }

  /**
   * 统一错误处理方法
   * 根据不同的错误类型进行相应的处理
   *
   * @param {Error} error - 错误对象
   */
  handleError(error) {
    // 服务器返回了错误状态码（4xx, 5xx）
    if (error.response) {
      // 获取HTTP状态码和错误信息
      const status = error.response.status
      const message = error.response.data?.message || error.message

      // 根据状态码进行不同的处理
      switch (status) {
        case 401:
          // 未授权错误，通常需要重新登录
          console.error('未授权，请重新登录')
          // TODO: 可以在这里添加跳转到登录页的逻辑
          break
        case 403:
          // 权限不足错误
          console.error('权限不足')
          break
        case 404:
          // 资源不存在错误
          console.error('请求的资源不存在')
          break
        case 500:
          // 服务器内部错误
          console.error('服务器内部错误')
          break
        default:
          // 其他HTTP错误
          console.error(`请求错误: ${status} - ${message}`)
      }
    } else if (error.request) {
      // 请求已发送但没有收到响应（网络错误）
      console.error('网络错误，请检查网络连接')
    } else {
      // 请求配置错误或其他错误
      console.error('请求配置错误:', error.message)
    }
  }

  /**
   * 通用请求方法
   * 所有具体HTTP方法的基础实现
   *
   * @param {string} url - 请求路径（相对路径）
   * @param {Object} options - 请求配置选项
   * @param {string} options.method - HTTP方法（GET, POST, PUT, DELETE等）
   * @param {Object} options.params - URL查询参数（GET、DELETE等请求均可使用）
   * @param {Object} options.data - 请求体数据（POST, PUT等请求使用）
   * @param {Object} options.headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  async request(url, options = {}) {
    // 解构配置参数，设置默认值
    const { method = 'GET', params = {}, data = {}, headers = {} } = options

    // 调用axios实例发送请求
    // 错误处理已经在拦截器中统一处理，这里不需要额外的try/catch
    const response = await this.instance({
      url,           // 请求路径
      method,        // HTTP方法
      params,        // GET / DELETE 等请求都发送查询参数
      data: method === 'GET' ? undefined : data,      // GET 请求不发送 body
      headers        // 请求头
    })

    return response
  }

  /**
   * GET请求方法
   * 用于获取资源数据
   *
   * @param {string} url - 请求路径
   * @param {Object} params - 查询参数对象
   * @param {Object} headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  get(url, params = {}, headers = {}) {
    return this.request(url, { method: 'GET', params, headers })
  }

  /**
   * POST请求方法
   * 用于创建新资源
   *
   * @param {string} url - 请求路径
   * @param {Object} data - 请求体数据
   * @param {Object} headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  post(url, data = {}, headers = {}) {
    return this.request(url, { method: 'POST', data, headers })
  }

  /**
   * PUT请求方法
   * 用于更新整个资源
   *
   * @param {string} url - 请求路径
   * @param {Object} data - 请求体数据
   * @param {Object} headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  put(url, data = {}, headers = {}) {
    return this.request(url, { method: 'PUT', data, headers })
  }

  /**
   * DELETE请求方法
   * 用于删除资源
   *
   * @param {string} url - 请求路径
   * @param {Object} params - 查询参数
   * @param {Object} headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  delete(url, params = {}, headers = {}) {
    return this.request(url, { method: 'DELETE', params, headers })
  }

  /**
   * PATCH请求方法
   * 用于部分更新资源
   *
   * @param {string} url - 请求路径
   * @param {Object} data - 请求体数据
   * @param {Object} headers - 自定义请求头
   * @returns {Promise} 返回Promise对象
   */
  patch(url, data = {}, headers = {}) {
    return this.request(url, { method: 'PATCH', data, headers })
  }

  /**
   * 文件上传方法
   * 支持上传进度监控
   *
   * @param {string} url - 上传接口路径
   * @param {FormData} formData - 表单数据对象
   * @param {Function} onProgress - 上传进度回调函数
   * @returns {Promise} 返回Promise对象
   */
  upload(url, formData, onProgress = null) {
    return this.instance.post(url, formData, {
      // 设置表单数据类型
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      // 上传进度回调
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          // 计算上传百分比
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          // 调用进度回调函数
          onProgress(percentCompleted)
        }
      }
    })
  }

  /**
   * 文件下载方法
   * 支持Blob流式下载和文件名设置
   *
   * @param {string} url - 下载接口路径
   * @param {Object} params - 查询参数
   * @param {string} filename - 下载文件名（可选）
   */
  async download(url, params = {}, filename = null) {
    try {
      // 发送GET请求，设置响应类型为blob
      const response = await this.instance.get(url, {
        params,
        responseType: 'blob'  // 重要：设置响应类型为二进制流
      })

      // 检查响应内容类型
      const contentType = response.headers && response.headers['content-type']

      // 调试：打印响应头信息
      console.log('📋 响应头信息:', response.headers)
      console.log('📄 Content-Type:', contentType)
      console.log('📎 Content-Disposition:', response.headers && response.headers['content-disposition'])

      // 如果响应是JSON而不是文件，说明有错误
      if (contentType && contentType.includes('application/json')) {
        // 将Blob转换为文本，解析错误信息
        const text = await new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.readAsText(response.data)
        })

        const errorData = JSON.parse(text)
        throw new Error(errorData.message || '导出失败：服务器返回了错误信息')
      }

      // 创建Blob对象，指定正确的MIME类型
      const blob = new Blob([response.data], {
        type: contentType || 'application/octet-stream'
      })

      // 检查文件大小，避免下载空文件
      if (blob.size === 0) {
        throw new Error('导出失败：文件内容为空')
      }

      // 创建对象URL
      const downloadUrl = window.URL.createObjectURL(blob)
      // 创建下载链接元素
      const link = document.createElement('a')
      link.href = downloadUrl

      // 设置下载文件名
      let finalFilename = filename

      if (!finalFilename) {
        // 尝试从响应头获取文件名
        const contentDisposition = response.headers && response.headers['content-disposition']
        console.log('🔍 解析Content-Disposition:', contentDisposition)

        if (contentDisposition) {
          /**
           * 文件名解析策略（按优先级）：
           * 1. RFC 5987编码格式: filename*=utf-8''<encoded-filename>
           *    - 用于支持非ASCII字符的国际化文件名
           *    - 示例: filename*=utf-8''%E7%94%A8%E6%88%B7%E5%88%97%E8%A1%A8.xlsx
           * 2. 标准格式: filename="<filename>"
           *    - 传统的文件名指定方式
           *    - 示例: filename="用户列表.xlsx"
           */

          // 1. 优先解析RFC 5987编码格式
          let fileNameMatch = contentDisposition.match(/filename\*\s*=\s*utf-8''([^;]+)/i)
          console.log('🔍 RFC 5987格式匹配结果:', fileNameMatch)

          // 2. 如果RFC 5987格式不存在，尝试标准格式
          if (!fileNameMatch || fileNameMatch.length < 2) {
            fileNameMatch = contentDisposition.match(/filename\s*=\s*"?([^";]+)"?/i)
            console.log('🔍 标准格式匹配结果:', fileNameMatch)
          }

          // 3. 如果成功匹配到文件名
          if (fileNameMatch && fileNameMatch.length >= 2) {
            // 提取文件名（匹配组的第一个元素）
            let extractedFilename = fileNameMatch[1]

            /**
             * URL解码处理：
             * - RFC 5987格式的文件名通常是URL编码的
             * - 标准格式的文件名可能包含URL编码字符
             * - 使用decodeURIComponent进行安全解码
             */
            if (extractedFilename.includes('%')) {
              try {
                extractedFilename = decodeURIComponent(extractedFilename)
                console.log('🔍 URL解码后文件名:', extractedFilename)
              } catch (e) {
                // 解码失败时记录警告，但继续使用原始文件名
                console.warn('文件名URL解码失败，使用原始名称:', extractedFilename)
                console.warn('解码错误详情:', e.message)
              }
            }

            // 去除文件名两端的空白字符和引号
            extractedFilename = extractedFilename.trim().replace(/^"|"$/g, '')

            // 验证文件名有效性
            if (extractedFilename && extractedFilename.length > 0) {
              finalFilename = extractedFilename
              console.log('✅ 成功解析文件名:', finalFilename)
            } else {
              console.warn('解析到的文件名为空，将使用默认文件名')
            }
          } else {
            console.warn('未匹配到有效的文件名格式')
          }
        } else {
          console.warn('响应头中未找到Content-Disposition字段')
        }

        // 4. 如果所有解析尝试都失败，使用默认文件名
        if (!finalFilename) {
          const timestamp = new Date().getTime()
          const fileExtension = this.getFileExtension(contentType)
          finalFilename = `export_${timestamp}${fileExtension}`
          console.log('🔍 使用默认文件名:', finalFilename)
        }
      } else {
        console.log('📁 使用传入的文件名:', finalFilename)
      }

      // 设置下载链接的文件名属性
      link.download = finalFilename
      console.log('📥 最终下载文件名:', finalFilename)

      // 设置链接样式为隐藏
      link.style.display = 'none'

      // 触发下载
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // 延迟释放对象URL，确保下载完成
      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl)
      }, 100)

    } catch (error) {
      console.error('下载失败:', error)

      // 如果是JSON错误，直接抛出错误信息
      if (error.message.includes('服务器返回了错误信息')) {
        throw error
      }

      // 其他错误统一处理
      throw new Error(`导出失败：${error.message}`)
    }
  }

  /**
   * 导出请求封装
   * 基于下载方法的导出功能
   *
   * @param {string} endpoint - 导出端点名称（配置文件中定义）
   * @param {Object} params - 导出参数
   * @param {string} filename - 导出文件名（可选）
   */
  async export(endpoint, params = {}, filename = null) {
    // 从配置中获取导出URL
    const exportUrl = config.export.endpoints[endpoint]
    console.log('请求路径为:', exportUrl)
    console.log('请求参数为:', params)
    if (!exportUrl) {
      throw new Error(`导出端点 ${endpoint} 不存在`)
    }

    // 调用下载方法
    await this.download(exportUrl, params, filename)
  }

  /**
   * 取消请求令牌生成器
   * 用于取消进行中的请求
   *
   * @returns {Object} 取消令牌对象
   * @property {Function} cancel - 取消函数
   * @property {Object} token - 取消令牌
   */
  cancelToken() {
    return axios.CancelToken.source()
  }

  /**
   * 根据内容类型获取文件扩展名
   * @param {string} contentType - MIME类型
   * @returns {string} 文件扩展名
   */
  getFileExtension(contentType) {
    if (!contentType) return '.xlsx' // 默认Excel格式

    const extensionMap = {
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'text/csv': '.csv',
      'application/zip': '.zip',
      'application/octet-stream': '.xlsx' // 二进制流默认Excel格式
    }

    // 检查是否包含特定关键词
    if (contentType.includes('excel') || contentType.includes('spreadsheet')) {
      return '.xlsx'
    }
    if (contentType.includes('pdf')) {
      return '.pdf'
    }
    if (contentType.includes('word') || contentType.includes('document')) {
      return '.docx'
    }
    if (contentType.includes('csv')) {
      return '.csv'
    }

    return extensionMap[contentType] || '.xlsx' // 默认Excel格式
  }
}

// 创建单例实例，全局使用同一个实例
// 这样可以保持配置和拦截器的一致性
export const request = new Request()

// 默认导出，便于导入使用
export default request
