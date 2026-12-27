---
title: "{{ replace .File.ContentBaseName "-" " " }}"
date: {{ .Date }}
summary: "글 제목 바로 아래에 보이는 한 문장"
sections:  # 소제목마다 짧은 이름 하나씩
  - 짧은 이름
answers:  # 소제목마다 밑에 보일 짧은 답 한 줄씩
  - 짧은 답.
marks:  # 첫 부분과 소제목마다 형광펜을 그을 문장 하나씩. 본문과 똑같이 적는다
  - 첫 문단.
  - 둘째 문단.
draft: true
---

첫 문단.

## 첫 소제목

둘째 문단.
