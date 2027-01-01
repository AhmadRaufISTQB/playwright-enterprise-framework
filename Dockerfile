# Runs the suite in the official Playwright image, so local runs match CI exactly.
#   docker build -t pw-framework .
#   docker run --rm -v "$PWD/allure-results:/app/allure-results" pw-framework
FROM mcr.microsoft.com/playwright:v1.65.0-noble

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .

ENV CI=true
CMD ["npx", "playwright", "test"]
