# 张晨 · AI 产品运营作品集

公开链接：**https://as5827.github.io/portfolio/**

PDF：https://as5827.github.io/portfolio/assets/portfolio.pdf

## 页面说明

- 静态页面，无外部依赖；适合直接投递“作品集链接”。
- 首页含作品集 4 页预览、微信公众号/抖音/ AI 项目入口、PDF 下载。
- 页面已设置 `noindex,nofollow`，不希望被搜索引擎收录。
- 作品集使用本人真实校园宣传材料（微信公众号推文节选、校园街访视频截图）和项目截图；数据项目已标注模拟数据。

## 文件

- `index.html`：作品集首页
- `assets/portfolio.pdf`：4 页作品集 PDF
- `assets/page-1.png` … `page-4.png`：PDF 页面预览图
- `.nojekyll`：GitHub Pages 静态发布

## 更新方式

替换 `assets/portfolio.pdf` 与四张预览图后，提交并推送到 `main`；GitHub Pages 会自动重新构建。

```bash
git add .
git commit -m "update portfolio"
git push
```
