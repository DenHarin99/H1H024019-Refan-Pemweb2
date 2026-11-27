import klien from './klien'

export const apiAktif = import.meta.env.VITE_API_AKTIF || 'fiber'
export async function login(email, kataSandi) {
  const dataLogin = {
    email,
    [apiAktif === 'laravel' ? 'password' : 'kata_sandi']: kataSandi,
  }

  const respons = await klien.post('/auth/login', dataLogin)

  return respons.data
}


export async function ambilProfil() {
  const respons = await klien.get('/auth/profil')

  return respons.data
}

export async function logout() {
  const respons = await klien.post('/auth/logout')

  return respons.data
}

