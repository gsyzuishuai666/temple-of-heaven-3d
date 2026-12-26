# 天坛 · 祈年殿｜建筑结构三维复原

一个可离线打开的可交互 3D 模型，以 **祈年殿（Hall of Prayer for Good Harvests）** 为核心，展示三重檐、柱网、斗拱、内部藻井与三层祈谷坛的空间关系。

![祈年殿 3D 模型预览](preview.png)

## 在线预览

GitHub Pages 部署完成后访问：

**https://gsyzuishuai666.github.io/temple-of-heaven-3d/**

## 打开方式

直接双击 `index.html` 即可；页面已把 Three.js 打包进 `bundle.js`，不需要联网或本地服务器。

- 需要支持 WebGL2 的桌面浏览器（Chrome / Edge / Firefox / Safari）。
- 如浏览器限制本地文件脚本，可在该目录运行 `python -m http.server 8080`，再访问 `http://localhost:8080`。

## 交互

- **拖拽**旋转，**滚轮**缩放。
- 左侧视图：
  - `外观`：完整建筑与祈谷坛。
  - `剖切`：切去前半部屋顶与墙体，看柱、梁、斗拱与藻井。
  - `结构`：屋顶半透明，显示木构架与柱网。
  - `内部`：进入殿内，看 4 根龙井柱、12 根金柱、藻井、神位宝座。
  - `爆炸`：三层屋顶分层抬升，显示屋架与柱网关系。
- 点击模型或金色标签查看构件说明。
- 可开关屋顶、墙体、斗拱、环境图层。
- **下载 GLB 模型**：从当前可见状态导出 `glb`，可导入 Blender / Unreal / Unity / Three.js 等。

## 模型范围

- 祈年殿主体：三重檐圆攒尖顶、蓝色琉璃瓦、鎏金宝顶、12 樘门/窗、4 根龙井柱、12 根金柱、12 根檐柱、8 根童柱、额枋、环形梁、4 类斗拱的简化表现。
- 内部：圆形地面、4 根龙井柱、12 根金柱、九龙藻井与雷公柱、悬挂宫灯、神位与宝座。
- 台基：三层汉白玉祈谷坛、望柱栏板、四面踏跺。
- 环境：简化围墙、祈年门、皇乾殿、东西配殿、树木与轴线甬道。

模型为 **结构示意复原**，不是测绘级模型。柱、梁、斗拱的数量和层级依据公开资料表达，细部尺寸、彩画、瓦作与真实构件并非逐件精确对应；内部陈设也为示意表现。

## 关键数据

| 项目 | 数值 |
|---|---|
| 祈年殿通高 | 约 38 m |
| 圆形平面直径 | 约 32 m |
| 祈谷坛 | 三层汉白玉，约 6 m 高 |
| 龙井柱 | 4 根，通高 19.2 m，直径 1.2 m |
| 金柱 | 12 根，象征十二个月 |
| 檐柱 | 12 根，象征十二时辰 |
| 童柱 | 8 根；合计 36 根木柱 |
| 斗拱 | 4 种、200 余攒 |
| 屋顶 | 三重檐圆攒尖顶，蓝色琉璃瓦 |

## 结构要点

- 平面为圆形，柱网呈同心圆放射状：内圈 4 根龙井柱、中圈 12 根金柱、外圈 12 根檐柱，分别承托上、中、下三层屋檐。
- 不用大梁长檩，由柱、弧形额枋、斗拱、梁、檩、椽、望板层层搭接，将屋面荷载传至柱网和台基。
- 8 根童柱立于上层枋木之上，辅助 4 根龙井柱承托上檐，并在外部形成每层 12 柱的规整效果。
- 溜金斗拱位于檐步与金步之间，以坐斗为支点平衡内外梁架，是三重檐大跨度结构的关键构件。
- 室内天花层层收进，汇聚于九龙藻井；中央雷公柱向上连接宝顶。

## 资料来源

1. 北京市公园管理中心：《天坛公园祈年殿内的28根大柱》  
   https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885585.html
2. 北京市人民政府：《趣说北京：天坛的建筑颜色和数量颇有学问，细节蕴藏先贤智慧》  
   https://www.beijing.gov.cn/shipin/qushuobeijing/19566.html
3. Visit Beijing: *The Temple of Heaven in Beijing*  
   https://english.visitbeijing.com.cn/article/47ONHkaedke
4. 科普时报：《天坛祈年殿的溜金斗拱》  
   https://digitalpaper.stdaily.com/http_www.kjrb.com/kjwzb/html/2022-11/04/content_543967.htm
5. 澎湃新闻·可视化星球：《从璀璨繁星到空无一物：600年前，天坛是如何建成的？》  
   https://m.thepaper.cn/newsDetail_forward_7136503  
   （该文模型参考王贵祥《北京天坛》、柳肃《北京天坛》等）
6. UNESCO World Heritage Centre: *Temple of Heaven: an Imperial Sacrificial Altar in Beijing*  
   https://whc.unesco.org/en/list/881/

## 许可

- **源代码**（`index.html`、`app.js`、`bundle.js`、`styles.css` 等）：[MIT](LICENSE)
- **3D 模型、贴图与美术资源**（`temple-of-heaven-hall-of-prayer.glb`、预览图等）：[CC BY 4.0](LICENSE-ASSETS)，可商用，需署名 `gsyzuishuai666` 并附上本仓库与协议链接。

## 文件

- `index.html` — 交互页面
- `styles.css` — 界面样式
- `bundle.js` — 打包后的 Three.js 与模型逻辑
- `temple-of-heaven-hall-of-prayer.glb` — 可下载的 GLB 模型
- `preview.png` / `preview-clean.png` — 预览图
- `app.js` — 模型源码（需重新打包后生效）
- `LICENSE` / `LICENSE-ASSETS` — 代码（MIT）与模型美术资源（CC BY 4.0）的许可协议

## 重新构建

```bash
npm install
npx esbuild app.js --bundle --format=iife --outfile=bundle.js --minify
```
