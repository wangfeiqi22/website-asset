FROM nginx:1.21.0-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY dwork2data.com.key /etc/nginx/dwork2data.com.key
COPY dwork2data.com_bundle.pem /etc/nginx/dwork2data.com_bundle.pem
COPY dist/ /usr/share/nginx/html/
VOLUME /usr/share/nginx/html/attachment
