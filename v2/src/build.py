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


def patch(text, pairs, label):
    """Swap exact snippets of the design's engine for the site's lighter versions."""
    for old, new in pairs:
        if text.count(old) != 1:
            sys.exit(f'{label}: expected exactly one {old!r}')
        text = text.replace(old, new)
    return text


# The site runs on student laptops with built-in graphics, so the renderer is lighter than the design's:
# the drawing buffer is kept only for poster captures, the shadow map is 1024 instead of 2048 and is
# redrawn when the runtime's quality object Q asks, and the pixel ratio follows Q (1.5 at most, lower
# when frames run slow).
engine = patch(engine, [
    ('antialias:true,alpha:true,preserveDrawingBuffer:true}',
     'antialias:true,alpha:true,preserveDrawingBuffer:forceP!==null}'),
    ('renderer.setPixelRatio(Math.min(devicePixelRatio,2));', 'renderer.setPixelRatio(Q.pr());'),
    ('renderer.shadowMap.type=THREE.PCFSoftShadowMap;',
     'renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false;'),
    ('key.shadow.mapSize.set(2048,2048);', 'key.shadow.mapSize.set(1024,1024);'),
], 'engine')
# The render loop reads positions the runtime has already measured instead of asking the layout every
# frame, skips the hero while it is below the screen too, and picks up quality changes.
render = patch(render, [
    ('var r=active.hero.getBoundingClientRect(); if(r.bottom<0) return;',
     'var r=heroBox(); if(r.bottom<0||r.top>innerHeight) return;'),
    ('var w=canvas.clientWidth,h=canvas.clientHeight;', 'var w=CV.w,h=CV.h;'),
    ('if(w!==active.W||h!==active.H){ active.W=w;active.H=h;',
     'if(w!==active.W||h!==active.H||Q.dirty){ Q.dirty=0; renderer.setPixelRatio(Q.pr()); active.W=w;active.H=h;'),
    ('var tot=active.hero.offsetHeight-innerHeight', 'var tot=r.height-innerHeight'),
    # the explode follows the scroll at the same pace whatever the frame rate (0.08 a frame at 60 fps)
    ('S.cur+=(p-S.cur)*(forceP!==null?1:0.08);', 'S.cur+=(p-S.cur)*(forceP!==null?1:1-Math.exp(-Q.dt/200));'),
    ('    renderer.render(S.scene,camera);\n  }',
     '    if(Q.shadow(Math.abs(p-S.cur)>1e-4)) renderer.shadowMap.needsUpdate=true;\n'
     '    renderer.render(S.scene,camera);\n  }'),
], 'render')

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
