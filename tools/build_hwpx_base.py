# 한글(HWPX) 기본 틀(템플릿)을 읽어 app/hwpx-base.js 로 만든다.
# 사용: python tools/build_hwpx_base.py <hwpx 스킬 templates/base 폴더>
import sys, re, json, pathlib
base = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent / "app" / "hwpx-base.js"
rd = lambda p: (base / p).read_text(encoding="utf-8")

header = rd("Contents/header.xml")
# --- 글자 모양 추가: 7=제목(20pt 굵게) 8=소제목(15pt 굵게) 9=본문(15pt) 10=작은글(12pt)
m = re.search(r'<hh:charPr id="0".*?</hh:charPr>', header, re.S)
c0 = m.group(0)
def mk(i, h, bold):
    s = c0.replace('id="0" height="1000"', f'id="{i}" height="{h}"')
    if bold: s = s.replace('<hh:underline', '<hh:bold/>\n        <hh:underline', 1)
    return s
new_c = "\n      ".join([mk(7,2000,True), mk(8,1500,True), mk(9,1500,False), mk(10,1200,False)])
header = header.replace('<hh:charProperties itemCnt="7">', '<hh:charProperties itemCnt="11">')
header = header.replace('</hh:charProperties>', "      " + new_c + "\n    </hh:charProperties>")
# --- 문단 모양 추가: 20=가운데 21~24=왼쪽 들여쓰기 0/1/2/3단계 25=오른쪽 정렬
m = re.search(r'<hh:paraPr id="0".*?</hh:paraPr>', header, re.S)
p0 = m.group(0)
def mp(i, align, left):
    s = p0.replace('<hh:paraPr id="0"', f'<hh:paraPr id="{i}"', 1)
    s = s.replace('horizontal="JUSTIFY"', f'horizontal="{align}"')
    s = s.replace('<hc:left value="0"', f'<hc:left value="{left}"')
    s = s.replace('<hc:prev value="0"', '<hc:prev value="200"')
    return s
new_p = "\n      ".join([mp(20,"CENTER",0), mp(21,"LEFT",0), mp(22,"LEFT",1000), mp(23,"LEFT",2200), mp(24,"LEFT",3400), mp(25,"RIGHT",0)])
header = header.replace('<hh:paraProperties itemCnt="20">', '<hh:paraProperties itemCnt="26">')
header = header.replace('</hh:paraProperties>', "      " + new_p + "\n    </hh:paraProperties>")

sec = rd("Contents/section0.xml")
# 첫 문단: secPr(쪽 설정)는 유지하고, 글자 run과 linesegarray 는 자리표시자로 바꾼다
sec = sec.replace('paraPrIDRef="0" styleIDRef="0"', 'paraPrIDRef="{{P0}}" styleIDRef="0"', 1)
sec = re.sub(r'\s*<hp:run charPrIDRef="0">\s*<hp:t/>\s*</hp:run>\s*<hp:linesegarray>.*?</hp:linesegarray>', '\n    {{FIRST_RUN}}', sec, count=1, flags=re.S)
sec = re.sub(r'(<hp:p id=")\d+(")', r'\g<1>{{ID0}}\2', sec, count=1)
assert '{{FIRST_RUN}}' in sec
head, tail = sec.split('</hs:sec>')
files = {
 "mimetype": rd("mimetype"),
 "version.xml": rd("version.xml"),
 "settings.xml": rd("settings.xml"),
 "META-INF/container.xml": rd("META-INF/container.xml"),
 "META-INF/container.rdf": rd("META-INF/container.rdf"),
 "META-INF/manifest.xml": rd("META-INF/manifest.xml"),
 "Contents/content.hpf": rd("Contents/content.hpf"),
 "Contents/header.xml": header,
}
js = "window.HWPX_BASE=" + json.dumps({"files": files, "secHead": head, "secTail": "</hs:sec>" + tail}, ensure_ascii=False) + ";\n"
out.write_text(js, encoding="utf-8")
print("wrote", out, len(js))
