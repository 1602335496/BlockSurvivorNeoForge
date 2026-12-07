# -*- coding: utf-8 -*-
"""Compile the bundled Bedrock Python 2 game into ES5 for NeoForge's Nashorn.
Run with Python 2.7 when changing source_reference. Players only need Java.
The compiler deliberately rejects syntax outside the original component's subset.
"""
from __future__ import print_function
import ast
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACK = glob.glob(os.path.join(ROOT, 'source_reference', 'behavior_pack_*'))[0]
OUTPUT = os.path.join(ROOT, 'src/main/resources/blocksurvivor/game')
MODULES = ('weapon_data attributes tables character_rules progression strikes structures '
           'equipment pets engine art rewards label_scales layout catalog shop_view '
           'upgrade_view pause_view prize_view stick_layout sound battle_art survivor_main').split()
FROZEN = {'weapon_data', 'tables', 'label_scales'}
REGULAR = {'update', 'get', 'clear', 'pop', 'remove', 'add', 'sort', 'index', 'count',
           'keys', 'values', 'items', 'extend', 'append', 'discard', 'intersection',
           'setdefault', 'popleft', 'lower', 'rstrip', 'isdigit', 'join', 'replace',
           'startswith', 'endswith', 'split', 'rsplit', 'rpartition', 'splitlines', 'encode', 'decode'}
SIGNATURES = {}
q = json.dumps

def module_tree(name):
    path = glob.glob(os.path.join(PACK, 'survivor', '*', name + '.py'))[0]
    return ast.parse(open(path, 'rb').read(), path)

def jsname(name):
    return '$' + name

class Compiler(object):
    def __init__(self):
        self.serial = 0
        self.generator = False

    def temp(self):
        self.serial += 1
        return '_v%d' % self.serial

    def bind(self, n, value):
        if isinstance(n, ast.Name):
            return 'var %s = %s;' % (jsname(n.id), value)
        if isinstance(n, (ast.Tuple, ast.List)):
            t = self.temp()
            return 'var %s=%s; ' % (t, value) + ' '.join(
                self.bind(x, '%s[%d]' % (t, i)) for i, x in enumerate(n.elts))
        if isinstance(n, ast.Attribute):
            return '%s.%s = %s;' % (self.expr(n.value), n.attr, value)
        if isinstance(n, ast.Subscript):
            if isinstance(n.slice, ast.Slice):
                return 'assignSlice(%s,%s);' % (self.expr(n.value), value)
            return 'put(%s,%s,%s);' % (self.expr(n.value), self.expr(n.slice.value), value)
        raise ValueError(ast.dump(n))

    def loop(self, target, iterator, body):
        seq, i = self.temp(), self.temp()
        return ('for (var %s=iter(%s), %s=0; %s<%s.length; %s++) {\n%s\n%s\n}' %
                (seq, self.expr(iterator), i, i, seq, i, self.bind(target, '%s[%s]' % (seq,i)), body))

    def expr(self, n):
        e = self.expr
        if n is None: return 'null'
        if isinstance(n, ast.Name): return {'True':'true','False':'false','None':'null'}.get(n.id,jsname(n.id))
        if isinstance(n, ast.Num): return repr(n.n).rstrip('L')
        if isinstance(n, ast.Str): return q(n.s.decode('utf8') if isinstance(n.s, str) else n.s)
        if isinstance(n, ast.Attribute):
            return 'attr(%s,%s)' % (e(n.value), q(n.attr)) if n.attr in METHOD_NAMES else '(%s).%s' % (e(n.value), n.attr)
        if isinstance(n, (ast.List, ast.Tuple, ast.Set)):
            items = '[' + ','.join(map(e,n.elts)) + ']'
            return '$set(%s)' % items if isinstance(n, ast.Set) else items
        if isinstance(n, ast.Dict):
            return 'mapping(['+','.join('[%s,%s]'%(e(k),e(v)) for k,v in zip(n.keys,n.values))+'])'
        if isinstance(n, ast.Subscript):
            if isinstance(n.slice, ast.Slice):
                return 'slicePy(%s,%s,%s,%s)'%(e(n.value),e(n.slice.lower),e(n.slice.upper),e(n.slice.step))
            return 'at(%s,%s)'%(e(n.value),e(n.slice.value))
        if isinstance(n, ast.BinOp): return self.binary(n.op,e(n.left),e(n.right))
        if isinstance(n, ast.UnaryOp):
            return '(!truth(%s))'%e(n.operand) if isinstance(n.op,ast.Not) else '(-%s)'%e(n.operand)
        if isinstance(n, ast.BoolOp):
            # Preserve operand values and Python truth, with short-circuiting.
            parts=map(e,n.values)
            out=parts[-1]
            for part in reversed(parts[:-1]):
                out='(function(v){return truth(v)?%s:%s;})(%s)'%((out,'v',part) if isinstance(n.op,ast.And) else ('v',out,part))
            return out
        if isinstance(n, ast.Compare):
            args=[e(n.left)]+map(e,n.comparators)
            cmp=[]
            for i,op in enumerate(n.ops):
                a,b=args[i:i+2]
                opt=type(op).__name__
                if opt in ('In','NotIn'): x=('!' if opt=='NotIn' else '')+'contains(%s,%s)'%(b,a)
                elif opt in ('Eq','NotEq'): x=('!' if opt=='NotEq' else '')+'equal(%s,%s)'%(a,b)
                elif opt in ('Is','IsNot'): x='%s %s %s'%(a,'===' if opt=='Is' else '!==',b)
                else: x='compare(%s,%s) %s 0'%(a,b,{'Lt':'<','LtE':'<=','Gt':'>','GtE':'>='}[opt])
                cmp.append(x)
            return '('+' && '.join(cmp)+')'
        if isinstance(n, ast.IfExp): return '(truth(%s)?%s:%s)'%(e(n.test),e(n.body),e(n.orelse))
        if isinstance(n, (ast.ListComp,ast.GeneratorExp,ast.SetComp,ast.DictComp)):
            isdict=isinstance(n,ast.DictComp)
            body='put(out,%s,%s);'%(e(n.key),e(n.value)) if isdict else 'out.push(%s);'%e(n.elt)
            for g in reversed(n.generators):
                for cond in reversed(g.ifs): body='if(truth(%s)){%s}'%(e(cond),body)
                body=self.loop(g.target,g.iter,body)
            result='$set(out)' if isinstance(n,ast.SetComp) else 'out'
            return '(function(){var out=%s;%s return %s;}())'%('mapping([])' if isdict else '[]',body,result)
        if isinstance(n, ast.Lambda): return self.function(n,False)
        if isinstance(n, ast.Call):
            method=isinstance(n.func,ast.Attribute)
            name=n.func.attr if method else getattr(n.func,'id','')
            obj=e(n.func.value) if method else None
            if not method and name in ('any','all') and len(n.args)==1 and isinstance(n.args[0],ast.GeneratorExp):
                gen=n.args[0]
                predicate='truth(%s)'%e(gen.elt)
                body=('if(%s)return true;'%predicate if name=='any' else 'if(!%s)return false;'%predicate)
                for clause in reversed(gen.generators):
                    for cond in reversed(clause.ifs):
                        body='if(truth(%s)){%s}'%(e(cond),body)
                    body=self.loop(clause.target,clause.iter,body)
                return '(function(){%s return %s;}())'%(body,'false' if name=='any' else 'true')
            args=map(e,n.args)
            if n.keywords:
                if name=='update':
                    args.append('mapping(['+','.join('[%s,%s]'%(q(k.arg),e(k.value)) for k in n.keywords)+'])')
                elif name in ('min','max','sorted','sort','deque'):
                    args.append('{'+','.join(q(k.arg)+':'+e(k.value) for k in n.keywords)+'}')
                else:
                    sig=next(s for s in SIGNATURES[name] if all(k.arg in s[len(args):] for k in n.keywords))
                    for k in n.keywords:
                        idx=sig.index(k.arg)
                        while len(args)<=idx:args.append('undefined')
                        args[idx]=e(k.value)
            if n.starargs:
                arglist='[%s].concat(%s)'%(','.join(args),e(n.starargs))
                return 'invoke(%s,%s,%s)'%(obj,q(name),arglist) if method else '%s.apply(null,%s)'%(e(n.func),arglist)
            if method and name in REGULAR:
                return 'method(%s,%s%s)'%(obj,q(name),(','+','.join(args)) if args else '')
            return '(%s)(%s)'%((obj+'.'+name) if method else e(n.func),','.join(args))
        raise ValueError(ast.dump(n))

    def binary(self, op,a,b):
        key=type(op).__name__
        funcs={'Add':'plus','Mult':'times','Mod':'modulo','Pow':'Math.pow','FloorDiv':'floorDiv','BitAnd':'intersect','BitOr':'union'}
        return '%s(%s,%s)'%(funcs[key],a,b) if key in funcs else '(%s %s %s)'%(a,{'Sub':'-','Div':'/'}[key],b)

    def block(self, nodes):
        return '\n'.join(filter(None,(self.stmt(n) for n in nodes)))

    def function(self,n,member):
        a=n.args
        args=[jsname(p.id) for p in a.args]
        defaults=map(self.expr,a.defaults)
        first=len(args)-len(defaults)
        setup=['if (%s === undefined) %s = _d%d;'%(args[i],args[i],i-first) for i in range(first,len(args))]
        if member:
            setup.insert(0,'var %s=this;'%args[0])
            args=args[1:]
        if a.vararg: setup.append('var %s=Array.prototype.slice.call(arguments,%d);'%(jsname(a.vararg),len(args)))
        old=self.generator
        self.generator=any(isinstance(el,ast.Yield) for el in ast.walk(n))
        if self.generator: setup.append('var _yielded=[];')
        body=self.block(n.body) if isinstance(n.body,list) else 'return %s;'%self.expr(n.body)
        fn='function(%s){\n%s\n%s\nreturn %s;\n}'%(','.join(args),'\n'.join(setup),body,'_yielded' if self.generator else 'null')
        self.generator=old
        if defaults:
            fn='(function(%s){return %s;})(%s)'%(','.join('_d%d'%i for i in range(len(defaults))),fn,','.join(defaults))
        return fn

    def stmt(self,n):
        e=self.expr
        if isinstance(n,ast.Expr):
            if isinstance(n.value,ast.Str): return ''
            if isinstance(n.value,ast.Yield):return '_yielded.push(%s);'%e(n.value.value)
            return e(n.value)+';'
        if isinstance(n,ast.Assign):
            value=e(n.value)
            if len(n.targets)==1:return self.bind(n.targets[0],value)
            t=self.temp()
            return 'var %s=%s; '%(t,value)+' '.join(self.bind(k,t) for k in n.targets)
        if isinstance(n,ast.AugAssign):return self.bind(n.target,self.binary(n.op,e(n.target),e(n.value)))
        if isinstance(n,ast.Delete):
            return '\n'.join('erase(%s,%s);'%(e(t.value),e(t.slice.value)) for t in n.targets)
        if isinstance(n,ast.For):return self.loop(n.target,n.iter,self.block(n.body))
        if isinstance(n,ast.While):return 'while(truth(%s)){\n%s\n}'%(e(n.test),self.block(n.body))
        if isinstance(n,ast.If):
            return 'if(truth(%s)){\n%s\n}%s'%(e(n.test),self.block(n.body),(' else {\n%s\n}'%self.block(n.orelse)) if n.orelse else '')
        if isinstance(n,ast.Return):return 'return %s;'%e(n.value)
        if isinstance(n,ast.Pass):return ''
        if isinstance(n,(ast.Break,ast.Continue)):return type(n).__name__.lower()+';'
        if isinstance(n,ast.Raise):return 'throw %s;'%e(n.type)
        if isinstance(n,ast.Print):return 'logMessage(%s);'%e(n.values[0])
        if isinstance(n,ast.TryFinally):return 'try{\n%s\n} finally {\n%s\n}'%(self.block(n.body),self.block(n.finalbody))
        if isinstance(n,ast.TryExcept):
            h=n.handlers[0]
            return 'try{\n%s\n} catch(%s){\n%s\n}'%(self.block(n.body),e(h.name) if h.name else '_error',self.block(h.body))
        if isinstance(n,ast.Import):
            return '\n'.join('var %s=M[%s];'%(jsname(a.asname or a.name),q(a.name.split('.')[-1])) for a in n.names)
        if isinstance(n,ast.ImportFrom):
            package=(n.module or '').split('.')[-1]
            return '\n'.join('var %s=M[%s]%s;'%(jsname(a.asname or a.name),q(a.name if package in ('','ui','core') else package),'' if package in ('','ui','core') else '.'+a.name) for a in n.names)
        if isinstance(n,ast.FunctionDef):return 'var %s=%s;'%(jsname(n.name),self.function(n,False))
        if isinstance(n,ast.ClassDef):
            cls=jsname(n.name)
            lines=['var %s=pyClass(%s);'%(cls,e(n.bases[0]) if n.bases else '$object')]
            for f in n.body:
                if not isinstance(f,ast.FunctionDef):continue
                deco=[v.id for v in f.decorator_list]
                fn=self.function(f,'staticmethod' not in deco)
                if 'property' in deco: lines.append('Object.defineProperty(%s.prototype,%s,{get:%s});'%(cls,q(f.name),fn))
                else:lines.append('%s.prototype.%s=%s;'%(cls,f.name,fn))
            return '\n'.join(lines)
        raise ValueError(ast.dump(n))

def generate():
    if not os.path.exists(OUTPUT):os.makedirs(OUTPUT)
    ui_file = os.path.join(ROOT, 'source_reference/resource_pack_metadata/ui/survivor_main.json')
    with open(os.path.join(OUTPUT, 'interface.json'), 'w') as f:
        json.dump(json.load(open(ui_file)), f, separators=(',', ':'))
    import struct
    textures = os.path.join(ROOT, 'src/main/resources/assets/blocksurvivor/textures/bedrock')
    sizes = {}
    for folder, _, files in os.walk(textures):
        for file in files:
            if file.endswith('.png'):
                path = os.path.join(folder, file)
                with open(path, 'rb') as image:
                    image.seek(16)
                    sizes['textures/' + os.path.relpath(path, textures)[:-4].replace(os.sep, '/')] = struct.unpack('>II', image.read(8))
    with open(os.path.join(OUTPUT, 'textures.json'), 'w') as f:
        json.dump(sizes, f, separators=(',', ':'), sort_keys=True)
    sys.path.insert(0,PACK)
    global METHOD_NAMES
    METHOD_NAMES=set(REGULAR)
    trees={name:module_tree(name) for name in MODULES}
    for tree in trees.values():
        for n in ast.walk(tree):
            if isinstance(n,ast.FunctionDef):
                METHOD_NAMES.add(n.name)
                params=[a.id for a in n.args.args]
                if params[:1]==['self']:params=params[1:]
                SIGNATURES.setdefault(n.name,[]).append(params)
    SIGNATURES['Game']=[['seed']]
    SIGNATURES['BattleView']=[['g','previous','blend','current']]
    for name in MODULES:
        if name in FROZEN:
            pkg='survivor.'+('ui.' if name=='label_scales' else 'core.')+name
            module=__import__(pkg,fromlist=['*'])
            values={k:v for k,v in vars(module).items() if k.isupper()}
            # Parse this data once; large table literals exceed a JVM method's size limit.
            code='M[%s]=readData(%s);'%(q(name),q(name))
            with open(os.path.join(OUTPUT,name+'.json'),'w') as f:json.dump(values,f,separators=(',',':'))
        else:
            tree=trees[name]
            defined=set()
            for n in tree.body:
                if isinstance(n,(ast.ClassDef,ast.FunctionDef)):defined.add(n.name)
                elif isinstance(n,ast.Assign):
                    for t in n.targets:
                        defined.update(el.id for el in ast.walk(t) if isinstance(el,ast.Name) and isinstance(el.ctx,ast.Store))
                elif isinstance(n,ast.ImportFrom):defined.update(a.asname or a.name for a in n.names)
            c=Compiler()
            code='M[%s]=(function(){\n%s\nreturn {%s};\n}());'%(q(name),c.block(tree.body),',\n'.join(q(k)+':'+jsname(k) for k in sorted(defined)))
        with open(os.path.join(OUTPUT,name+'.js'),'w') as f:f.write('// Generated from '+name+'.py by tools/compile_game.py\n'+code+'\n')
    with open(os.path.join(OUTPUT,'modules.json'),'w') as f:json.dump(MODULES,f)

if __name__=='__main__':
    generate()
