plugins {
	java
	id("org.springframework.boot") version "3.3.5"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.crystal"
version = "0.0.1-SNAPSHOT"
description = "Demo project for Spring Boot"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(21)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter")
	implementation("org.springframework.boot:spring-boot-starter-web")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-security")
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-mail")
	
	// JWT 의존성 추가
	implementation("io.jsonwebtoken:jjwt-api:0.11.5")
	runtimeOnly("io.jsonwebtoken:jjwt-impl:0.11.5")
	runtimeOnly("io.jsonwebtoken:jjwt-jackson:0.11.5")
	
	// 데이터베이스 (MySQL)
	runtimeOnly("com.mysql:mysql-connector-j:8.0.33")
	
	
	
	// 개발 도구 (임시 비활성화)
	// developmentOnly("org.springframework.boot:spring-boot-devtools")
	
	// 테스트 관련 의존성 제거됨 (프로덕션 환경에 집중)
}

// 테스트 관련 태스크 제거됨

// Java 컴파일 옵션
tasks.withType<JavaCompile> {
	options.compilerArgs.addAll(listOf(
		"-Xlint:unchecked",
		"-Xlint:deprecation",
		"-parameters"
	))
}

// bootRun 태스크에 인코딩 설정 추가
tasks.named<org.springframework.boot.gradle.tasks.run.BootRun>("bootRun") {
	jvmArgs = listOf(
		"-Dfile.encoding=UTF-8",
		"-Dconsole.encoding=UTF-8",
		"-Duser.timezone=Asia/Seoul"
	)
}
