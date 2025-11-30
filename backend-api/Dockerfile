FROM oven/bun:latest

WORKDIR /app

COPY package.json bun.lock tsconfig.json ./
RUN bun install --frozen-lockfile --production

COPY src ./src

EXPOSE 55001

CMD ["bun", "run", "src/index.ts"]
