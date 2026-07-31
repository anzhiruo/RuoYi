# ============================================================
# RuoYi 后端镜像（多阶段构建）
#   构建阶段：maven:3.9-eclipse-temurin-17（Java 17 + Maven 3.9）
#   运行阶段：eclipse-temurin:17-jre
#
# 构建方式：
#   docker build -t ruoyi-backend .
# ============================================================

FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build

# 复制整个后端工程（.dockerignore 已排除 target、前端等无关目录）
COPY . .

# 打包并跳过测试，产物为可执行 fat jar：ruoyi-admin/target/ruoyi-admin.jar
RUN mvn -B -DskipTests -Dmaven.test.skip=true clean package

# ---------------- 运行阶段 ----------------
FROM eclipse-temurin:17-jre

ENV TZ=Asia/Shanghai \
    LANG=C.UTF-8 \
    JAVA_OPTS="-Xms256m -Xmx1024m"

WORKDIR /app

COPY --from=build /build/ruoyi-admin/target/ruoyi-admin.jar /app/ruoyi-admin.jar

# 上传目录（对应 ruoyi.profile，docker-compose 中挂载命名卷）
RUN mkdir -p /home/ruoyi/uploadPath
VOLUME ["/home/ruoyi/uploadPath"]

# 后端监听端口（application.yml: server.port=80）
EXPOSE 80

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -Duser.timezone=Asia/Shanghai -Djava.security.egd=file:/dev/./urandom -jar /app/ruoyi-admin.jar"]
