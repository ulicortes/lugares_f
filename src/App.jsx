import { useEffect, useState } from 'react'
import './App.css';
import { Lugar } from './Lugar';
import { ordenarLugaresPorDistancia } from './location';
import Usuario from './Usuario';
import { crear_usuario, guardar, lugares_de_usuario, traer_lugares, traer_usuarios } from './metodos';

function App() {
  const [lugares, setLugares] = useState([]);
  const [lugares_elegidos, setLugaresElegidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [user, setUser] = useState(null);
  const [nuevo_usuario, setNuevoUsuario] = useState("");
  const [modal_nuevo, setModalNuevo] = useState(false);
  const [agrego_usuario, setAgregoNuevoUsuario] = useState(false);

  useEffect(() => {
    async function carga() {
      try {

        let rsp = await traer_lugares();
        let usuarios = await traer_usuarios();

        if(!rsp.ok) throw new Error(`Error HTTP ${rsp.status}`);
        if(!usuarios.ok) throw new Error(`Error HTTP ${usuarios}`);

        const resData = await rsp.json();
        const usrs = await usuarios.json();

        setUsuarios(usrs.usuarios);
        if (!navigator.geolocation) {
          setLugares(resData.places);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const sortedPlaces = ordenarLugaresPorDistancia(resData.places, latitude, longitude);
            setLugares(sortedPlaces);
          },
          (error) => {
            console.warn('No se pudo obtener ubicación:', error.message);
            setLugares(resData.places);
          }
        );
      } catch (error) {
        console.log(error)
      }
    }

    carga();
  }, [user]);

  async function crearUsuario() {
    try {
      let res = await crear_usuario(nuevo_usuario);
      if (!res.ok) {
        throw new Error(d`Error HTTP ${res.status}`);
      }
      setNuevoUsuario("")
      let usuarios = await traer_usuarios();
      let u = await usuarios.json()
      setUsuarios(u.usuarios);
    } catch (error) {
      console.error('Falló el POST:', error);
    }
  }

  const lugares_usuario = async (usuario_elegido) => {
    let up = await lugares_de_usuario(usuario_elegido);
    if (!up.ok) throw new Error(d`Error HTTP ${res.status}`);
    const uplaces = await up.json();
    setLugaresElegidos(uplaces.places.places);
  }

  const agregar_lugar = async (nuevo) => {
    let aux = [...lugares_elegidos];
    if (!aux.some((p) => p.id === nuevo.id)) aux.push(nuevo);
    setLugaresElegidos(aux);
    try {
      let res = await guardar(aux, user);
      if (!res.ok) throw new Error(d`Error HTTP ${res.status}`);
      await lugares_usuario(user);
    } catch (error) {
      console.log(error);
    }
  }

  const quitar_lugar = async (id) => {
    let aux = lugares_elegidos.filter((p) => p.id !== id);
    setLugaresElegidos(aux);
    try {
      let res = await guardar(aux, user);
      if (!res.ok) throw new Error(d`Error HTTP ${res.status}`);
      await lugares_usuario(user);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className='w-full h-[120vh] flex flex-col justify-between overflow-y-auto'>
      <div className='w-full h-full bg-green-500 p-4 flex flex-col justify-center gap-5 items-center'>
        <select className='w-fit bg-amber-100 rounded-lg' onChange={(e) => { setUser(e.target.value); lugares_usuario(e.target.value) }}>
          <option defaultValue={0}>Selecciona un usuario</option>
          {usuarios && usuarios.length > 0 && usuarios.map((u, i) => {
            return <option key={i}>{u}</option>
          })}
        </select>
        {modal_nuevo && <div className='w-[40%] h-[40%] bg-amber-300 flex flex-row justify-center items-center gap-2 rounded-md'>
          <input className='bg-white border-2 border-black rounded-md text-center' placeholder='Crear un nuevo usuario' type="text" value={nuevo_usuario} onChange={(e) => setNuevoUsuario(e.target.value)} />
          <button className='cursor-pointer bg-slate-900 text-white p-1 rounded-lg hover:bg-slate-600' onClick={() => { crearUsuario(); setModalNuevo(false) }}>Crear</button>
          <button className='cursor-pointer bg-red-500 text-white p-1 rounded-lg hover:bg-red-600' onClick={() => { setModalNuevo(false) }}>Cerrar</button>
        </div>}
        {!modal_nuevo && <button className='bg-slate-900 text-white p-1 rounded-lg' onClick={() => { setModalNuevo(true) }}>Crear un nuevo usuario</button>}
      </div>
      {user && <div className='w-full h-full bg-green-100 p-4 flex flex-row flex-wrap justify-start gap-5 items-center'>
        <h1 className='w-full text-2xl text-center font-bold'>Lugares de {user}</h1>
        {lugares_elegidos && lugares_elegidos.length !== 0 ? lugares_elegidos.map((p) => {
          return <Lugar key={p.id} p={p} fn={quitar_lugar} accion={0} />
        }) : <h1 className='w-full text-md text-center'>Sin lugares elegidos</h1>}
      </div>}
      {user && <div className='w-full h-full bg-green-300 py-4 flex flex-row flex-wrap justify-center gap-4 items-center'>
        <h1 className='w-full text-2xl text-center font-bold'>Lugares disponibles</h1>
        {lugares.map((p) => {
          if (!lugares_elegidos.some(place => place.id === p.id)) return <Lugar key={p.id} p={p} fn={agregar_lugar} accion={1} />
        })}
      </div>}
    </div>
  )
}

export default App
