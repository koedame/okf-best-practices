# frontmatter

명세가 요구하는 frontmatter 키는 하나이고, 그 밖에 페이지에 어떤 키가 있어야 하는지는 여러분이 정합니다. 이 페이지들은 우리가 어떤 키를 필수로 했는지, 이미 frontmatter가 있는 페이지에 어떻게 키를 추가했는지, 타입과 설명과 마이그레이션 커밋에서 무엇이 잘못되었는지를 다룹니다.

* [type만이 아니라 title과 description도 필수로 합니다](require-three-keys.md) - 명세가 요구하는 것은 type뿐이지만 인덱스 줄은 title과 description으로 만들어집니다. 자신의 번들에서는 세 키를 모두 필수로 하고, 키가 없는 페이지는 실패하는 방식마다 다른 메시지와 함께 거부하십시오.
* [이미 있는 frontmatter 위에 OKF 키를 얹습니다](add-keys-without-breaking-existing-ones.md) - 도구가 이미 페이지의 frontmatter를 읽고 있다면, 맨 위에 type, title, description을 추가하고 기존 키는 모두 그대로 두십시오. 그 때문에 나오는 유효성 검사 도구의 알림은 받아들이고, 명세가 정의한 키와 충돌할 때만 키 이름을 바꾸십시오.
* [설명은 페이지를 읽은 뒤에 씁니다](write-descriptions-by-reading.md) - 아무도 읽지 않은 텍스트로 설명을 한꺼번에 채우지 마십시오. 설명은 인덱스를 읽는 사람이 페이지를 열지 말지 판단하는 근거이므로 틀린 설명은 엉뚱한 곳으로 보냅니다. 우리는 설명 약 360개를 페이지 하나씩 썼습니다.
* [타입 어휘를 작은 표 하나로 정합니다](fix-the-type-vocabulary.md) - 명세는 type 값을 등록하지 않으므로 목록을 직접 정하지 않으면 번들이 유사한 말들로 흩어집니다. 허용하는 타입을 표 하나에 두고, 그 밖의 타입은 표를 메시지에 담아 거부하며, 표와 작성 규칙과 검사를 같은 변경에서 바꾸십시오.
* [템플릿에서 복사한 페이지는 type Template을 그대로 가집니다](template-type-left-behind.md) - 템플릿 파일 자체가 type이 Template인 개념이면, 거기서 복사한 페이지는 틀린 type으로 시작하고 명세는 아무 말도 하지 않습니다. 기대하는 type을 디렉터리에 묶고, 바꿀 줄을 검사가 짚어 주게 하십시오.
* [frontmatter만 바꾼 커밋은 오래된 페이지를 가립니다](frontmatter-only-commits-hide-stale-pages.md) - 페이지의 마지막 커밋으로 날짜를 정하는 오래된 페이지 탐지기는 frontmatter를 추가한 커밋도 편집으로 취급하므로, 본문이 낡은 페이지가 후보에서 빠집니다. 페이지의 날짜는 본문을 바꾼 마지막 커밋으로 정하십시오.
