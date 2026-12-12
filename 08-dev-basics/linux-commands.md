---
title: 리눅스 기본 명령어
description: 서버, 터미널, CI, adb shell에서 바로 쓰는 리눅스 명령어를 파일 다루기, 내용 보기와 검색, 권한, 프로세스, 네트워크, 파이프와 리다이렉션으로 나눠 정리해요.
updated: 2026-12-12
tags: [linux, 실무, 터미널]
---

## 왜 알아야 할까?

서버, Docker, CI(GitHub Actions), macOS 터미널, Android의 `adb shell`까지 모두 **유닉스 계열 셸**이에요. GUI 없이 일해야 하는 순간이 반드시 와요.

> [!NOTE]
> Windows에서는 **Git Bash**나 **WSL**을 쓰면 아래 명령어를 그대로 쓸 수 있어요.

## 위치와 이동

```bash
pwd                 # 지금 위치
ls -al              # 목록 (숨김 파일 포함, 자세히)
cd ~/projects       # 이동 (~ = 홈)
cd ..               # 상위 폴더
cd -                # 직전 위치로
```

## 파일·폴더 다루기

```bash
mkdir -p a/b/c          # 폴더 만들기 (중간 폴더까지)
touch memo.txt          # 빈 파일
cp a.txt b.txt          # 복사 (폴더는 cp -r)
mv old.txt new.txt      # 이동 / 이름 바꾸기
rm file.txt             # 삭제 (폴더는 rm -r)
```

> [!CAUTION]
> `rm`은 **휴지통 없이 바로 삭제**돼요. 특히 `rm -rf`는 경로를 두 번 확인하세요. 변수가 비어 있으면 `rm -rf $DIR/`가 `rm -rf /`가 될 수 있어요.

## 내용 보기와 검색

```bash
cat file.txt            # 전체 출력
less big.log            # 페이지 단위로 보기 (q로 종료, /로 검색)
head -n 20 file         # 앞 20줄
tail -n 50 app.log      # 끝 50줄
tail -f app.log         # 새 줄이 생기면 계속 출력 (로그 실시간 보기)

grep "ERROR" app.log            # 줄 검색
grep -rn "TODO" src/            # 폴더 전체에서, 줄 번호와 함께
grep -i "timeout" app.log       # 대소문자 무시

find . -name "*.kt"             # 이름으로 파일 찾기
find . -size +10M               # 10MB 넘는 파일
```

## 파이프와 리다이렉션

**작은 명령어를 이어서** 큰 일을 해요. 리눅스의 핵심 철학이에요.

```bash
cmd > out.txt           # 결과를 파일로 (덮어쓰기)
cmd >> out.txt          # 이어 쓰기
cmd 2> err.txt          # 에러만 파일로
cmd > all.txt 2>&1      # 출력 + 에러 모두

# | (파이프): 앞 명령의 출력을 뒤 명령의 입력으로
grep "ERROR" app.log | wc -l                          # 에러 줄 수
cat access.log | cut -d' ' -f1 | sort | uniq -c | sort -rn | head
#   ↑ 접속 로그에서 IP별 요청 수 상위 10개
```

## 권한

```bash
ls -l deploy.sh
-rwxr-xr--  1 me staff  512 Dec 12 deploy.sh
 │└┬┘└┬┘└┬┘
 │ 소유자 그룹 기타      r=읽기(4) w=쓰기(2) x=실행(1)
```

```bash
chmod +x deploy.sh       # 실행 권한 추가 → ./deploy.sh 로 실행
chmod 600 key.pem        # 나만 읽기·쓰기 (비밀키는 이렇게)
chmod 755 dir            # 나: 전부, 나머지: 읽기·실행
sudo 명령                 # 관리자 권한으로 실행
```

> [!TIP]
> CI에서 `./gradlew: Permission denied`가 나면 `chmod +x gradlew`(또는 `git update-index --chmod=+x gradlew`)로 해결해요.

## 프로세스

```bash
ps aux | grep java       # 실행 중인 프로세스 찾기
top / htop               # CPU·메모리 사용량 실시간
kill 1234                # 종료 요청 (PID)
kill -9 1234             # 강제 종료 (최후의 수단)
lsof -i :8080            # 8080 포트를 쓰는 프로세스 찾기
command &                # 백그라운드 실행
```

## 디스크와 시스템

```bash
df -h          # 디스크 남은 공간
du -sh *       # 폴더별 크기
free -h        # 메모리 (Linux)
uname -a       # 시스템 정보
```

## 네트워크

```bash
curl https://api.example.com/health               # HTTP 요청
curl -i -X POST -H "Content-Type: application/json" \
     -d '{"title":"test"}' https://api.example.com/memos
ping example.com                                   # 연결 확인
ssh user@server                                    # 원격 접속
scp file.txt user@server:/tmp/                     # 원격 복사
```

## 환경 변수

```bash
echo $HOME
export API_URL=https://dev-api.example.com    # 현재 셸에서 설정
env | grep API                                # 확인
```

비밀 값(토큰, 키)은 코드가 아니라 **환경 변수**나 CI의 **Secrets**로 넣어요.

## 앱 개발자의 자주 쓰는 조합

```bash
adb devices                                   # 연결된 기기
adb logcat | grep -i "memoapp"                # 내 앱 로그만
adb shell pm list packages | grep example     # 설치된 패키지
./gradlew assembleDebug --stacktrace          # 빌드 실패 원인 자세히
```

## 정리

- 이동 `cd/ls/pwd`, 파일 `cp/mv/rm/mkdir`, 보기·검색 `cat/less/tail -f/grep/find`.
- **파이프(`|`)와 리다이렉션(`>`)** 으로 작은 명령을 조합.
- 권한 `chmod`, 프로세스 `ps/kill/lsof`, 네트워크 `curl/ssh`, 비밀은 **환경 변수**.
