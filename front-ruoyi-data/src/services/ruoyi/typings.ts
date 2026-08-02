/**
 * RuoYiData 后端 API 类型定义
 */

/** 通用响应（AjaxResult） */
export interface RuoYiDataResult<T = unknown> {
  code: number | string;
  msg?: string;
  data?: T;
  [key: string]: unknown;
}

/** 分页响应（TableDataInfo） */
export interface RuoYiDataTable<T = unknown> {
  code: number;
  msg?: string;
  rows: T[];
  total: number;
}

/** 当前登录用户（SysUser 关键字段，password/salt 已被 @JsonIgnore） */
export interface CurrentUser {
  userId: number;
  deptId: number;
  loginName: string;
  userName: string;
  email?: string;
  phonenumber?: string;
  sex?: string; // 0 男 1 女 2 未知
  avatar?: string;
  status?: string; // 0 正常 1 停用
  admin?: boolean;
  dept?: {
    deptId: number;
    deptName: string;
    parentId?: number;
  };
}

/** /getInfo 响应（AjaxResult 平铺：user/roles/permissions 在顶层，无 data 字段） */
export interface GetInfoResult {
  code: number;
  msg?: string;
  user: CurrentUser;
  roles: string[]; // 角色权限字符，如 ['admin', 'common']
  permissions: string[]; // 菜单权限码，如 ['system:user:list', '*:*:*']
}

/** 登录参数 */
export interface LoginParams {
  username: string;
  password: string;
  rememberMe?: boolean;
  validateCode?: string;
}

/** 登录结果 */
export interface LoginResult {
  status?: 'ok' | 'error';
  message?: string;
}

/** 服务器监控 —— CPU（sys/used/wait/free/total 均为百分比 0-100） */
export interface ServerCpu {
  cpuNum: number; // 核心数
  total: number; // 总使用率（%）
  sys: number; // 系统使用率（%）
  used: number; // 用户使用率（%）
  wait: number; // IO 等待率（%）
  free: number; // 空闲率（%）
}

/** 服务器监控 —— 内存（后端已换算为 GB） */
export interface ServerMem {
  total: number; // 内存总量（GB）
  used: number; // 已用（GB）
  free: number; // 剩余（GB）
  usage: number; // 使用率（0-100）
}

/** 服务器监控 —— JVM（后端已换算为 MB） */
export interface ServerJvm {
  total: number; // JVM 已分配内存（MB）
  max: number; // JVM 最大内存（MB）
  free: number; // JVM 空闲内存（MB）
  used: number; // JVM 已用内存（MB）
  usage: number; // 使用率（0-100）
  version: string; // JDK 版本
  home: string; // JVM 路径
}

/** 服务器监控 —— 系统信息 */
export interface ServerSys {
  computerName: string; // 服务器名称
  computerIp: string; // 服务器 IP
  osName: string; // 操作系统
  osArch: string; // 系统架构
  userDir: string; // 项目路径
}

/** 服务器监控 —— 磁盘分区 */
export interface ServerSysFile {
  dirName: string; // 盘符路径
  sysTypeName: string; // 盘符类型
  typeName: string; // 文件类型
  total: string; // 总大小
  free: string; // 剩余大小
  used: string; // 已使用
  usage: number; // 使用率 %
}

/** /monitor/server 响应 data */
export interface ServerInfo {
  cpu: ServerCpu;
  mem: ServerMem;
  jvm: ServerJvm;
  sys: ServerSys;
  sysFiles: ServerSysFile[];
}
