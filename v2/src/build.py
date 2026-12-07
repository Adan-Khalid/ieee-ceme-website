"""Build v2/ieee.js: the v2 runtime (runtime.js) with the 3D machine engine
lifted unchanged from the Rebrand design (design.html).  Run: python v2/src/build.py"""
import pathlib, subprocess, sys

HERE = pathlib.Path(__file__).parent
src = (HERE / 'design.html').read_text(encoding='utf-8')
rt = (HERE / 'runtime.js').read_text(encoding='utf-8')


def between(text, start, end, label):
    a = text.find(start)
    if a < 0 or text.find(start, a + 1) >= 0:
        sys.exit(f'{label}: start marker not found exactly once')
    b = text.find(end, a)
    if b < 0:
        sys.exit(f'{label}: end marker not found')
    return text[a:b + len(end)]


# 3D engine: materials, builders for the six machines, renderer and scene factory
engine = between(src, '  var THREE=window.THREE, renderer=null',
                 'return scenes[i]={scene:sc,root:root,def:def,cur:0,ao:ao};\n  }', 'engine')
render = between(src, '  function render(now){', '    renderer.render(S.scene,camera);\n  }', 'render')

body = (engine + '\n'
        '  var tmp=THREE?new THREE.Vector3():null, t0=performance.now();\n'
        + render + '\n'
        '  return { ok:!!renderer, canvas:canvas, render:render,\n'
        '    mount:function(h,i){ active={hero:h,S:getScene(i),W:0,H:0}; active.S.cur=0; } };\n')

if rt.count('/*@@ENGINE@@*/') != 1:
    sys.exit('runtime: engine placeholder not found exactly once')
out = rt.replace('/*@@ENGINE@@*/', body)

dst = HERE.parent / 'ieee.js'
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(out, encoding='utf-8', newline='\n')
subprocess.run(['node', '--check', str(dst)], check=True)
print(f'wrote {dst.relative_to(HERE.parent.parent)} ({len(out.encode()):,} bytes), syntax OK')
