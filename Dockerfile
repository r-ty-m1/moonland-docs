# syntax=docker/dockerfile:1.7
FROM node:22-alpine

WORKDIR /app
# 分成幾層複製（2026-12-01）：公司映像倉庫拒收太大的單一層（413 Payload Too Large），
# 整個網站約 232 MB、3D 模型就佔 105 MB，所以把大的媒體拆開，每層 70 MB 以內。
# 新增大檔案時，注意不要讓某一層超過大約 90 MB。
COPY --chown=node:node assets/media/models/m-3d-04.glb assets/media/models/m-3d-05.glb assets/media/models/m-3d-06.glb assets/media/models/
COPY --chown=node:node assets/media/models/m-3d-07.glb assets/media/models/m-3d-08.glb assets/media/models/m-3d-09.glb assets/media/models/
COPY --chown=node:node --exclude=**/*.glb assets/media/models assets/media/models
COPY --chown=node:node assets/media/chat assets/media/chat
COPY --chown=node:node assets/media/recipes assets/media/recipes
COPY --chown=node:node assets/media/video assets/media/video
COPY --chown=node:node assets/media/lab assets/media/lab
COPY --chown=node:node --exclude=assets/media/models --exclude=assets/media/chat --exclude=assets/media/recipes --exclude=assets/media/video --exclude=assets/media/lab . .
# 編輯後台的內容、上傳的圖片、回饋存在 /app/storage（部署時掛 vibe.yaml 的 persistence 磁碟；沒掛時容器內也能寫）
RUN mkdir -p /app/storage && chown node:node /app/storage

# node 使用者的 UID/GID 是 1000（平台要求）
USER node
ENV PORT=8080 HOST=0.0.0.0 NODE_ENV=production DATA_DIR=/app/storage
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null || exit 1

CMD ["node", "server/server.js"]
