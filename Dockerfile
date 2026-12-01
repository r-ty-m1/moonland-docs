# 分層建置（2026-12-01）：公司映像倉庫拒收太大的單一層（413 Payload Too Large），
# 整個網站約 232 MB、3D 模型就佔 105 MB。先在暫時的 src 階段把大的媒體搬到 /p/1…/p/7，
# 最後的映像再一份一份複製，每層 70 MB 以內（src 階段不會推到倉庫）。
# 新增大檔案時，注意不要讓某一層超過大約 90 MB；搬不到檔案（例如改了檔名）建置會直接失敗，照新檔名改這裡。
FROM node:22-alpine AS src
COPY . /src
RUN set -e; cd /src; \
  part() { d="/p/$1"; shift; for f in "$@"; do mkdir -p "$d/$(dirname "$f")"; mv "$f" "$d/$f"; done; }; \
  part 1 assets/media/models/m-3d-04.glb assets/media/models/m-3d-05.glb assets/media/models/m-3d-06.glb; \
  part 2 assets/media/models/m-3d-07.glb assets/media/models/m-3d-08.glb assets/media/models/m-3d-09.glb; \
  part 3 assets/media/models; \
  part 4 assets/media/chat; \
  part 5 assets/media/recipes; \
  part 6 assets/media/video; \
  part 7 assets/media/lab

FROM node:22-alpine
WORKDIR /app
COPY --from=src --chown=node:node /p/1/ ./
COPY --from=src --chown=node:node /p/2/ ./
COPY --from=src --chown=node:node /p/3/ ./
COPY --from=src --chown=node:node /p/4/ ./
COPY --from=src --chown=node:node /p/5/ ./
COPY --from=src --chown=node:node /p/6/ ./
COPY --from=src --chown=node:node /p/7/ ./
COPY --from=src --chown=node:node /src/ ./
# 編輯後台的內容、上傳的圖片、回饋存在 /app/storage（部署時掛 vibe.yaml 的 persistence 磁碟；沒掛時容器內也能寫）
RUN mkdir -p /app/storage && chown node:node /app/storage

# node 使用者的 UID/GID 是 1000（平台要求）
USER node
ENV PORT=8080 HOST=0.0.0.0 NODE_ENV=production DATA_DIR=/app/storage
EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" >/dev/null || exit 1

CMD ["node", "server/server.js"]
