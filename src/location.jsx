function toRad(valor) {
    return (valor * Math.PI) / 180;
}

export function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio medio de la Tierra en km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export function ordenarLugaresPorDistancia(lugares, userLat, userLon) {
    if (!Array.isArray(lugares)) return [];

    return [...lugares]
        .map((lugar) => ({
            ...lugar,
            distanciaKm: calcularDistanciaKm(userLat, userLon, lugar.lat, lugar.lon),
        }))
        .sort((a, b) => a.distanciaKm - b.distanciaKm);
}