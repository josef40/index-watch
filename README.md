# 📊 Index Watch

A Spring Boot app that tracks major stock market indices (SPY, QQQ, IWM).

## 🧬 Architecture
* **Frontend:** HTML, CSS, JavaScript
* **Backend:** Spring Boot 4.1.2

## 🔧 Prerequisites
* `JDK 25+`
* `Maven 3.x`

## 📐 Project Structure
```
index-watch/
└── src/
    └── main/
        ├── java/
        │   └── com/
        │       └── josef/
        │           └── indexwatch/
        │               ├── controller/
        │               │   └── AppController.java
        │               ├── model/
        │               │   ├── DailyClose.java
        │               │   └── PriceRow.java
        │               ├── repository/
        │               │   └── DailyCloseRepository.java
        │               ├── service/
        │               │   └── AppService.java
        │               └── App.java
        └── resources/
            └── static/
                ├── index.html
                ├── script.js
                └── style.css
```

## 🚀 Getting Started
1. Run `App.java`
2. Open **http://localhost:8080**