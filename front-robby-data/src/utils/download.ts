/**
 * 将后端返回的文件流（Blob）触发浏览器下载。
 * 若后端返回的是 JSON 错误（如无权限时返回 {code, msg}），解析并抛出带 msg 的错误。
 */
export async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  // 正常导出为 xlsx（application/vnd...），错误响应为 application/json
  if (blob.type?.includes('application/json')) {
    let msg = '导出失败';
    try {
      const text = await blob.text();
      const parsed = JSON.parse(text) as { msg?: string };
      if (parsed?.msg) {
        msg = parsed.msg;
      }
    } catch {
      // 非 JSON 内容按普通失败处理
    }
    throw new Error(msg);
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
