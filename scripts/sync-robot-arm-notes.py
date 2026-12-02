"""Split the arm notes into site pages and resolve Obsidian heading links

Usage: python scripts/sync-robot-arm-notes.py <notes.md>
The PDF and its original diagram live under public/files and public/images
"""
from pathlib import Path
from collections import Counter
from urllib.parse import unquote, quote
import json
import re
import sys
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / 'pages/learning-path/robot-arm-development'
BASE = '/learning-path/robot-arm-development'
IMAGE = '/images/learning/robot-arm-development/command-feedback-system-map.png'
PDF = '/files/robot-arm-development/system-map-and-tutorial.pdf'


def slugify(text):
    # Valaxy 0.28's default heading slug, also checked against built HTML
    text = unicodedata.normalize('NFKD', text)
    text = re.sub(r'[\u0300-\u036f\x00-\x1f]', '', text)
    text = re.sub(r'''[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+''', '-', text)
    text = re.sub('-{2,}', '-', text).strip('-')
    return re.sub(r'^(\d)', r'_\1', text).lower()


INLINE_MARKUP = re.compile(
    r'(?P<ticks>`+).*?(?P=ticks)|\$\$.*?\$\$|\$[^$\n]+\$'
    r'|\]\((?:\\.|[^()\n\\]|\([^()\n]*\))*\)|<[^>\n]+>|https?://[^\s<>|]+|\\.'
)
MARKS = r'.!?,:;\u3002\u2026，、：；！？．'
END_MARKS = re.compile(rf'[{MARKS}]+(?=[{MARKS}”’」』）)】*_]*[ \t]*$)')


def format_prose(text):
    """Format the prose of a generated page, retaining Markdown and TeX syntax"""
    lines = []
    block = ''
    for line in text.splitlines():
        stripped = line.strip()
        fence = re.match(r'^(`{3,}|~{3,})', stripped)
        if block:
            lines.append(line)
            if re.fullmatch(re.escape(block[0]) + '{' + str(len(block)) + ',}', stripped):
                block = ''
            continue
        if fence or stripped == '$$':
            block = fence[1] if fence else '$$'
            lines.append(line)
            continue
        if re.fullmatch(r'\|[ \t:|-]+\|', stripped):
            lines.append(line)
            continue

        # Hide inline expressions before identifying table boundaries or sentence ends
        protected = []

        def protect(match):
            protected.append(match[0])
            return f'\x00{len(protected) - 1}\x00'

        marked = INLINE_MARKUP.sub(protect, line)
        if stripped.startswith('|'):
            cells = marked.split('|')
            marked = '|'.join(END_MARKS.sub('', cell).replace('\u3002', '<br>') for cell in cells)
        else:
            marked = END_MARKS.sub('', marked)
            continuation = re.match(r'^(\s*(?:[-*+] |\d+[.)] ))', marked)
            separator = '\n' + ' ' * len(continuation[1]) if continuation else '\n\n'
            marked = re.sub(r'\u3002+(?=[”’」』）)】])', '', marked).replace('\u3002', separator)
        lines.append(re.sub(r'\x00(\d+)\x00', lambda m: protected[int(m[1])], marked))
    return '\n'.join(lines)


SUMMARIES = {
    '': '以视觉抓放为线索，整理本体、软件、外设和整机验证中的原理、算例与实验方法',
    'guide': '从一次视觉抓放追踪命令、反馈与物理结果，关联模块职责和三条开发路线',
    'phase-1': '从作业条件确定结构与驱动，通过装配、测量和独立验证建立模型所需的物理依据',
    'phase-2': '通用基础、模型、感知、执行、控制、规划与任务的接口、算法和验证方法',
    'phase-3': '相机、力觉、工具和示教设备的安装、接线、固件、测量与整机协作',
    'phase-4': '从模型仿真与单关节部署推进整臂联调，沿视觉抓放记录核对性能与恢复条件',
    'appendix': '运行架构分工、仿真平台、术语、故障索引与参考资料',
    'phase-2/basics': '模块部署、物理量、时间与实时运行、命令所有权、运行模式和保护路径',
    'phase-3/basics': '外设安装、供能、模型归属、数据与动作反馈，以及从台架到装机的核对方法',
    '1': '把作业流程、工具、负载、姿态与节拍转成构型和工作空间要求',
    '2': '连杆、传动、驱动选型、供配电与走线，以及加载偏差的分段核对',
    '3': '装配基准、零位映射、质量参数来源及本体的几何、负载与动态验证',
    '4': '空间表示、运动学、动力学、几何标定与参数辨识，并用独立数据核对模型',
    '5': '关节状态、视觉定位、接触与持物判断，以及观测时间对齐和场景更新',
    '6': '驱动模式、通信与状态机、周期交接，区分请求值、接受值与实测值',
    '7': '关节与末端运动控制、动力学补偿、力控制、柔顺交互与控制器切换',
    '8': '可行性、路径搜索、配时与轨迹优化，以及在线更新、暂停和接续检查',
    '9': '技能条件、异步动作、任务规划、取消恢复与人工接管',
    '10': '成像与力觉设备的选型、安装、采集、标定及台架检查',
    '11': '夹爪与工具的结构、供能、固件和持物判断，以及辅助轴与工位协同',
    '12': '示教装置、采样校准、遥操作映射、离合、接管与重连输入基准',
    '13': '模型与观测仿真、在环验证、单关节部署、整臂运行和同步记录',
    '14': '按同一时间轴核对视觉抓放、故障定位、持物取消与日志回放',
    '15': '定位、实时与作业性能的验收口径，组合工况验证、参数维护与复测',
    'appendix/a': 'MCU 独立、主机直控与主机和 MCU 协同的运行边界与实施路线',
    'appendix/b': '按验证问题选择仿真平台，核对模型、接口、时间与实际物理作用',
    'appendix/c': '从术语或故障现象定位相关原理、接口与验证方法',
    'appendix/references': '机械臂系统开发相关的官方文档、研究论文、技术资料与配套 PDF',
}


def main(source_path):
    source = Path(source_path).read_text(encoding='utf-8-sig')
    headings = list(re.finditer(r'^(#{1,6}) (.+)$', source, re.M))
    starts = [h for h in headings if len(h[1]) == 2 and h[2] != '首页总目录']
    assert len(starts) == 6, 'Expected guide, four parts, and appendix'
    pages = []
    owners = {}

    def add(key, title, body, level, content_type, phase=None, order=1):
        page = dict(key=key, title=format_prose(title), body=body.strip(), level=level,
                    content_type=content_type, phase=phase, order=order)
        pages.append(page)
        owners[title] = (key, None)
        for heading in re.finditer(r'^#{1,6} (.+)$', body, re.M):
            assert heading[1] not in owners, heading[1]
            owners[heading[1]] = (key, slugify(format_prose(heading[1])))

    title = headings[0][2]
    add('', title, source[headings[0].end():starts[0].start()], 1, 'learning-route')
    group_keys = ['guide', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'appendix']
    for index, (start, group) in enumerate(zip(starts, group_keys)):
        end = starts[index + 1].start() if index + 1 < len(starts) else len(source)
        section = source[start.end():end]
        children = list(re.finditer(r'^### (.+)$', section, re.M)) if group != 'guide' else []
        overview = section[:children[0].start()] if children else section
        add(group, start[2], overview, 2, 'learning-phase', group, index + 1)
        for order, child in enumerate(children, 1):
            end_child = children[order].start() if order < len(children) else len(section)
            name = child[1]
            if name.startswith('基础、'):
                slug = 'basics'
            elif name == '参考资料':
                slug = 'references'
            else:
                slug = re.match(r'(\d+|[A-C])\.', name)[1].lower()
            add(f'{group}/{slug}', name, section[child.end():end_child], 3,
                'learning-reference' if slug == 'references' else 'learning-chapter', group, order)

    assert len(owners) == len(headings), 'Every source heading must have a destination'
    assert len(pages) == 28, f'Unexpected page count: {len(pages)}'
    links = 0
    rendered = []
    for page in pages:
        def convert_link(match):
            nonlocal links
            label, fragment = match.groups()
            target, anchor = owners[unquote(fragment)]
            destination = BASE + (f'/{target}' if target else '')
            if anchor:
                destination = ('' if target == page['key'] else destination) + '#' + quote(anchor, safe='-_')
            links += 1
            return f'[{label}]({destination})'

        body = re.sub(r'\[([^\]\n]*)\]\(#([^\n)]+)\)', convert_link, page['body'])
        body = re.sub(r'\]\(([^)]+\.pdf)\)',
                      lambda m: f']({PDF})' if unquote(m[1]) == '机械臂系统知识地图与分层进阶教程.pdf' else m[0], body)
        body = re.sub(r'^```mermaid\n[\s\S]*?^```[ \t]*$',
                      f'![视觉抓放的命令主线、感知反馈、模型与保护路径]({IMAGE})\n\n'
                      f'命令主线与横贯职责；保护路径作用于驱动与工具 · [查看原图]({IMAGE}) · [图源：配套资料，第 6 页]({PDF}#page=6)',
                      body, flags=re.M)
        shift = page['level'] - 1
        if shift:
            body = re.sub(r'^(#{2,6}) ', lambda m: '#' * max(2, len(m[1]) - shift) + ' ', body, flags=re.M)
        # Source tables may be visually aligned with hundreds of spaces
        body = '\n'.join(re.sub(r' +\|', ' |', line) if line.startswith('|') else line for line in body.splitlines())
        body = format_prose(body)
        key = page['key']
        summary_key = key.rsplit('/', 1)[-1] if re.search(r'/\d+$', key) else key
        if re.search(r'/\d+$', key):
            page['order'] = int(key.rsplit('/', 1)[-1])
        meta = dict(title='机械臂系统开发' if not key else page['title'], layout='technical-doc',
                    contentType=page['content_type'], track='robot-arm-development',
                    order=page['order'], parentLink=('/learning-path' if not key else BASE if page['content_type']=='learning-phase' else BASE+'/'+page['phase']),
                    summary=SUMMARIES[summary_key])
        if page['phase']:
            meta['phase'] = page['phase']
        if page['content_type'] == 'learning-chapter':
            meta.update(status='ready', toc=True, tags=['机械臂', '学习笔记'], categories=['技术积累', '机械臂系统开发'])
        if not key:
            meta['hideDocumentIndex'] = True
        frontmatter = '\n'.join(f'{k}: {json.dumps(v,ensure_ascii=False)}' for k,v in meta.items())
        # Reference pages use index.md like group overviews
        relative = key+'/index.md' if page['content_type'] != 'learning-chapter' else key+'.md'
        relative = relative.lstrip('/')
        rendered.append((relative, f'---\n{frontmatter}\n---\n\n{body}'.rstrip() + '\n'))

    assert links == len(re.findall(r'\]\(#[^\n)]+\)', source)), 'Not every internal link was converted'
    assert not any('```mermaid' in body for _,body in rendered)
    combined = '\n'.join(body for _,body in rendered)
    for pattern in [r'https?://[^\s)>]+', r'\$\$[\s\S]*?\$\$|(?<!\$)\$(?!\$)[^\n$]*?\$(?!\$)']:
        assert Counter(re.findall(pattern, source)) == Counter(re.findall(pattern, combined)), 'Source references or equations changed'
    # Only the dedicated generated document subtree is replaced
    assert PAGES.resolve() == ROOT.resolve() / 'pages/learning-path/robot-arm-development'
    for path in PAGES.rglob('*.md'):
        assert path.resolve().is_relative_to(PAGES.resolve())
        path.unlink()
    for relative, contents in rendered:
        path = PAGES / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(contents, encoding='utf-8', newline='\n')
    print(json.dumps({'pages':len(rendered), 'headings':len(owners), 'links':links},ensure_ascii=False))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
