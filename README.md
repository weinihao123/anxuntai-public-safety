# 安巡台本地演示版

在线演示：<https://weinihao123.github.io/anxuntai-public-safety/>

该项目复刻目标站点的公开前端界面、演示数据和交互，并关闭了对目标生产数据库的连接。

## 运行

```bash
npm install
npm run dev
```

浏览器访问终端显示的本地地址，在登录页点击“进入首版演示”。

- `/`：工作人员演示入口
- `/admin-demo.html`：管理员演示入口

## GitHub Pages

推送到 `main` 分支后，GitHub Actions 会自动构建并发布站点。工作流会生成 SPA 路由回退页，直接刷新 `/tasks` 等内部路径也可正常打开。

## 构建

```bash
npm run build
npm run preview
```

说明：这是本地演示数据版本，不会读取或修改目标站点的后台数据；需要正式投入使用时，应接入自有数据库、身份认证、文件存储和地图服务。
