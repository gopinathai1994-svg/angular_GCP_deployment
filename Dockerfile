# ===== STAGE 1: Angular build pannura stage =====
FROM node:22-alpine AS build
WORKDIR /app

# Dependencies first install panrom (caching kaga)
COPY package*.json ./
RUN npm install

# Baaki code ellam copy
COPY . .

# Production build
RUN npm run build -- --configuration production

# ===== STAGE 2: Nginx serve pannura stage =====
FROM nginx:alpine

# ⚠️ Unga actual dist folder name podunga (PART 2-la check pannadhu)
COPY --from=build /app/dist/healthcare-employee-app/browser /usr/share/nginx/html

# Nginx config copy
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Cloud Run port 8080-la thaan app edukkum
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]