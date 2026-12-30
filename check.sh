#!/bin/sh
# 사이트를 만들고 올려도 되는지 확인한다. 쓰는 법: sh check.sh [사이트 주소]
# 주소를 적지 않으면 hugo.toml에 적힌 주소로 만든다.
# 글과 지도가 어긋나 있으면 hugo가 멈추고 이유를 알려 준다.
set -eu
cd "$(dirname "$0")"
hugo --cleanDestinationDir ${1:+--baseURL "$1"}

bad=0
stop() { echo "멈춤: $1"; bad=1; }
grep -rnI '·' content data/map.toml && stop "가운뎃점이 있습니다."
grep -rnE '^draft: *true' content && stop "초안으로 표시된 글이 있습니다. 넣을 때 draft 줄을 지웁니다."
grep -rnIE '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}|01[016789]-?[0-9]{3,4}-?[0-9]{4}' content data hugo.toml && stop "메일 주소나 전화번호로 보이는 것이 있습니다."
[ "$bad" = 0 ] || exit 1
echo "확인을 마쳤습니다. 결과는 public 폴더에 있습니다."
