export async function crear_usuario(nuevo_usuario) {
    try {
        const res = await fetch('http://localhost:3000/usuarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: nuevo_usuario,
                places: [],
            }),
        });

        return res;
    } catch (error) {
        console.error('Falló el POST:', error);
    }
}

export const lugares_de_usuario = async (usuario_elegido) => {
    let up = await fetch(`http://localhost:3000/usuario_lugares/${usuario_elegido}`, {
        method: 'GET'
    });
    // const uplaces = await up.json();
    return up;
}

export const traer_usuarios = async () => {
    try {
        let usuarios = await fetch(`http://localhost:3000/usuarios`, {
            method: 'GET'
        });
        // const usrs = await usuarios.json();
        return usuarios;
    } catch (error) {
        console.log(error);
    }
}

export const guardar = async (lista, user) => {
    try {
        let rsp = await fetch(`http://localhost:3000/usuario_lugares/${user}`, {
            headers: {
                'Content-Type': 'application/json',
            },
            method: 'PUT',
            body: JSON.stringify({ places: lista }),
        });

        return rsp;
    } catch (error) {
        console.log(error)
    }
}

export const traer_lugares = async () => {
    let lugares = await fetch('http://localhost:3000/lugares', {
        method: 'GET'
    });
    return lugares;
}