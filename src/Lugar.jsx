export function Lugar({p, fn, accion}) {
    return <div onClick={() => {if(accion === 1) fn(p); else fn(p.id)}} className='w-64 flex flex-col justify-center items-center bg-amber-200 border-2 border-black shadow-lg shadow-black/30 hover:shadow-sm cursor-pointer rounded-md'>
        <img className='w-full rounded-t-sm' src={`./${p.image.src}`} alt={p.image.alt} />
        <h1>{p.title}</h1>
    </div>
}