// 正常工作。
export {}

export interface Window {
  /**
   * 关闭当前窗口
   */
  delTagViews: Function
}

export interface ResponseResult {
  /**
   * 响应数据包
   */
  data: any
  /**
   * 响应码
   */
  code: number
  /**
   * 消息
   */
  message: string
}

declare module 'axios' {
  export interface AxiosRequestConfig {
    /**
     * 自定义属性
     */
    common?: string
  }

  export interface AxiosResponse {
    /**
     * 忆科自定义数据响应体
     */
    data?: ResponseResult
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    /**
     * 附件服务器地址
     */
    $attachmentServer: string
    /**
     * dwork 服务
     */
    $dworkServer: string
  }
}
