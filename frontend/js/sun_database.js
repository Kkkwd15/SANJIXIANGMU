/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 * 数据库连接页脚本：提交用户名/密码到后端测试 MySQL 连接
 */

(function () {
  const sun_form = document.getElementById('sun_connect_form');
  const sun_username_input = document.getElementById('sun_username');
  const sun_password_input = document.getElementById('sun_password');
  const sun_btn = document.getElementById('sun_connect_btn');
  const sun_msg = document.getElementById('sun_msg');
  const sun_db_info = document.getElementById('sun_db_info');
  const sun_db_info_list = document.getElementById('sun_db_info_list');

  // 显示提示信息（type: success / error）
  function sun_show_msg(text, type) {
    sun_msg.textContent = text;
    sun_msg.className = 'sun_msg sun_msg_' + type;
    sun_msg.hidden = false;
  }

  // 渲染连接成功后的数据库信息
  function sun_render_info(data) {
    const sun_items = [
      `<li><strong>主机：</strong>${data.host}</li>`,
      `<li><strong>用户：</strong>${data.user}</li>`,
      `<li><strong>MySQL 版本：</strong>${data.mysql_version}</li>`,
      `<li><strong>数据库列表：</strong>${data.databases.join('、')}</li>`
    ];
    sun_db_info_list.innerHTML = sun_items.join('');
    sun_db_info.hidden = false;
  }

  // 提交连接请求
  async function sun_submit(e) {
    e.preventDefault();
    const sun_username = sun_username_input.value.trim();
    const sun_password = sun_password_input.value;

    if (!sun_username) {
      sun_show_msg('请输入用户名', 'error');
      return;
    }

    sun_btn.disabled = true;
    sun_btn.textContent = '连接中…';
    sun_msg.hidden = true;
    sun_db_info.hidden = true;

    try {
      const sun_res = await fetch('/api/sun_db/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: sun_username, password: sun_password })
      });

      const sun_data = await sun_res.json();
      // 服务器返回的数据输出到浏览器控制台
      console.log('服务器返回：', sun_data);

      if (sun_data.code === 0) {
        sun_show_msg('✅ ' + sun_data.msg, 'success');
        sun_render_info(sun_data.data);
      } else {
        sun_show_msg('❌ ' + sun_data.msg, 'error');
      }
    } catch (sun_err) {
      // 错误信息输出到浏览器控制台
      console.error('请求失败：', sun_err);
      sun_show_msg('❌ 请求失败：' + sun_err.message, 'error');
    } finally {
      sun_btn.disabled = false;
      sun_btn.textContent = '连 接 数 据 库';
    }
  }

  sun_form.addEventListener('submit', sun_submit);
  console.log('[sun] 数据库连接页加载完成（默认账号 root / root）');
})();
