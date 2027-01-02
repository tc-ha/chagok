---
title: "{{ replace .File.ContentBaseName "-" " " }}"
date: {{ .Date }}
summary: "One sentence shown right under the title"
sections:  # index.md와 순서와 수가 같게, 영어로 적는다
  - Short name
answers:
  - Short answer.
marks:  # 영어 본문과 똑같이 적는다
  - First paragraph.
  - Second paragraph.
draft: true
---

First paragraph.

## First heading

Second paragraph.
