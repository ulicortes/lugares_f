import { useEffect, useState } from 'react'
import './App.css';
import { Lugar } from './Lugar';
import { ordenarLugaresPorDistancia } from './location';
import Usuario from './Usuario';

function App() {
  const [lugares, setLugares] = useState([]);
  const [lugares_elegidos, setLugaresElegidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [user, setUser] = useState(null);

  const lugares_usuario = async (usuario_elegido) => {
    let up = await fetch(`http://localhost:3000/usuario_lugares/${usuario_elegido}`, {
      method: 'GET'
    });
    const uplaces = await up.json();
    setLugaresElegidos(uplaces.places.places);
  }

  useEffect(() => {
    async function carga() {
      try {

        let rsp = await fetch('http://localhost:3000/lugares', {
          method: 'GET'
        });
        let usuarios = await fetch('http://localhost:3000/usuarios', {
          method: 'GET'
        })
        const resData = await rsp.json();
        const usrs = await usuarios.json();
        setUsuarios(usrs.usuarios);
        // console.log(uplaces.places)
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

  async function crearUsuarioPrueba() {
    try {
      const res = await fetch('http://localhost:3000/usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: 'u2',
          name: 'Ulises',
          places: [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Error HTTP ${res.status}`);
      }

      console.log('Respuesta del backend:', data);
    } catch (error) {
      console.error('Falló el POST:', error);
    }
  }

  const agregar_lugar = async (nuevo) => {
    let aux = [...lugares_elegidos];
    if (!aux.some((p) => p.id === nuevo.id)) aux.push(nuevo);
    setLugaresElegidos(aux);
    try {
      await guardar(aux);
      let up = await fetch('http://localhost:3000/usuario_lugares/Ulises', {
        method: 'GET'
      });
      const uplaces = await up.json();
      setLugaresElegidos(uplaces.places.places);
      let user = await fetch('http://localhost:3000/usuarios', {
        methos: 'POST',
        body: JSON.stringify({ "id": "u1", "name": "Ulises", "places": [] })
      })
    } catch (error) {
      console.log(error);
    }
  }

  const quitar_lugar = async (id) => {
    let aux = lugares_elegidos.filter((p) => p.id !== id);
    setLugaresElegidos(aux);
    try {
      await guardar(aux);
      let up = await fetch('http://localhost:3000/usuario_lugares/Ulises', {
        method: 'GET'
      });
      const uplaces = await up.json();
      setLugaresElegidos(uplaces.places.places);
    } catch (error) {
      console.log(error);
    }
  }

  const guardar = async (lista) => {
    try {
      let rsp = await fetch('http://localhost:3000/usuario_lugares/Ulises', {
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PUT',
        body: JSON.stringify({ places: lista }),
      });

      const resData = await rsp.json();
      console.log(resData)
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className='w-full h-[120vh] flex flex-col justify-between overflow-y-auto'>
      <div className='w-full h-full bg-green-500 p-4 flex flex-col justify-center gap-5 items-center'>
        {/* {usuarios.length > 0 && usuarios.map((u) => {
          return <Usuario key={u} user={u} />
        })} */}
        <h1>Selecciona un usuario</h1>
        <select className='w-fit bg-amber-100' onChange={(e) => { setUser(e.target.value); lugares_usuario(e.target.value)}}>
          <option defaultValue={0}>Selecciona un usuario</option>
          {usuarios.length > 0 && usuarios.map((u, i) => {
            return <option key={i}>{u}</option>
          })}
          {usuarios.length === 0 && <option>Crear un nuevo usuario</option>}
        </select>
      </div>
      <div className='w-full h-full bg-green-100 p-4 flex flex-row flex-wrap justify-start gap-5 items-center'>
        <button type="button" onClick={crearUsuarioPrueba}>
          Crear usuario de prueba
        </button>
        <h1 className='w-full text-2xl text-center font-bold'>Lugares de {user}</h1>
        {lugares_elegidos && lugares_elegidos.length !== 0 ? lugares_elegidos.map((p) => {
          return <Lugar key={p.id} p={p} fn={quitar_lugar} accion={0} />
        }) : <h1 className='w-full text-md text-center'>Sin lugares elegidos</h1>}
      </div>
      <div className='w-full h-full bg-green-300 py-4 flex flex-row flex-wrap justify-center gap-4 items-center'>
        <h1 className='w-full text-2xl text-center font-bold'>Lugares disponibles</h1>
        {lugares.map((p) => {
          if (!lugares_elegidos.some(place => place.id === p.id)) return <Lugar key={p.id} p={p} fn={agregar_lugar} accion={1} />
        })}
      </div>
    </div>
  )
}

export default App
