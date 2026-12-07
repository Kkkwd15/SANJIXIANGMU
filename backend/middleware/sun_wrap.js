/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 控制器包装：统一捕获异常，避免进程崩溃并返回统一格式
 */

const { sun_fail } = require('../utils/sun_response');

function sun_wrap(handler) {
  return (req, res, next) => {
    try {
      const result = handler(req, res, next);
      if (result && typeof result.catch === 'function') {
        result.catch((err) => {
          console.error('[sun] 接口异常：', err);
          if (!res.headersSent) sun_fail(res, `服务异常：${err.message}`, 500, 500);
        });
      }
    } catch (err) {
      console.error('[sun] 接口异常：', err);
      if (!res.headersSent) sun_fail(res, `服务异常：${err.message}`, 500, 500);
    }
  };
}

module.exports = { sun_wrap };
