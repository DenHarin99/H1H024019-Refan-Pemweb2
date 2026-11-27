
import { useEffect, useState } from 'react'
import {
  ambilDaftarMahasiswa,
  ambilDaftarProgramStudi,
  simpanMahasiswa,
  hapusMahasiswa,
} from '../api/layananMahasiswa'

export default function DaftarMahasiswa() {
  const [daftar, setDaftar] = useState([])
  const [meta, setMeta] = useState(null)
  const [halaman, setHalaman] = useState(1)
  const [cari, setCari] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')

  const [formTerbuka, setFormTerbuka] = useState(false)
  const [programStudi, setProgramStudi] = useState([])
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)
  const [pesanSukses, setPesanSukses] = useState('')
  const [galatValidasi, setGalatValidasi] = useState([])
  const [galatUmum, setGalatUmum] = useState('')

  const [form, setForm] = useState({
    program_studi_id: '',
    nim: '',
    nama: '',
    email: '',
    angkatan: '',
    ipk: '',
  })

  useEffect(() => {
    let dibatalkan = false

    async function muatData() {
      setSedangMemuat(true)
      setPesanGalat('')

      try {
        const hasil = await ambilDaftarMahasiswa({
          halaman,
          cari,
          per_halaman: 10,
        })

        if (!dibatalkan) {
          setDaftar(hasil.data)
          setMeta(hasil.meta)
        }
      } catch (galat) {
        if (!dibatalkan) {
          setPesanGalat('Gagal memuat data mahasiswa')
        }
      } finally {
        if (!dibatalkan) {
          setSedangMemuat(false)
        }
      }
    }

    const penunda = setTimeout(muatData, 400)

    return () => {
      dibatalkan = true
      clearTimeout(penunda)
    }
  }, [halaman, cari])

  async function bukaForm() {
    setFormTerbuka(true)
    setGalatValidasi([])
    setGalatUmum('')
    setPesanSukses('')

    try {
      const hasil = await ambilDaftarProgramStudi()
      setProgramStudi(hasil.data)
    } catch (galat) {
      setGalatUmum('Gagal mengambil daftar program studi')
    }
  }

  function ubahForm(peristiwa) {
    const { name, value } = peristiwa.target

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }))
  }

  async function kirimForm(peristiwa) {
    peristiwa.preventDefault()

    setSedangMenyimpan(true)
    setGalatValidasi([])
    setGalatUmum('')
    setPesanSukses('')

    try {
      await simpanMahasiswa({
        ...form,
        program_studi_id: Number(form.program_studi_id),
        angkatan: Number(form.angkatan),
        ipk: Number(form.ipk),
      })

      setPesanSukses('Mahasiswa berhasil ditambahkan!')

      setForm({
        program_studi_id: '',
        nim: '',
        nama: '',
        email: '',
        angkatan: '',
        ipk: '',
      })

      setHalaman(1)
      setCari('')

      // Menunggu sebentar agar daftar dimuat ulang.
      setTimeout(() => {
        setFormTerbuka(false)
        setPesanSukses('')
      }, 1200)
    } catch (galat) {
      const respons = galat.response?.data

      if (respons?.galat) {
        setGalatValidasi(respons.galat)
      } else {
        setGalatUmum(
          respons?.pesan || 'Gagal menyimpan data mahasiswa'
        )
      }
    } finally {
      setSedangMenyimpan(false)
    }
  }

  async function konfirmasiHapus(mahasiswa) {
  const yakin = window.confirm(
    `Apakah kamu yakin ingin menghapus mahasiswa ${mahasiswa.nama}?`
  )

  if (!yakin) return

  try {
    await hapusMahasiswa(mahasiswa.id)

    const hasil = await ambilDaftarMahasiswa({
      halaman,
      cari,
      per_halaman: 10,
    })

    // Jika halaman menjadi kosong setelah penghapusan,
    // pindah ke halaman sebelumnya.
    if (hasil.data.length === 0 && halaman > 1) {
      setHalaman(halaman - 1)
    } else {
      setDaftar(hasil.data)
      setMeta(hasil.meta)
    }

    alert('Mahasiswa berhasil dihapus!')
  } catch (galat) {
    alert(
      galat.response?.data?.pesan ||
      'Gagal menghapus data mahasiswa'
    )
  }
}

  function pesanField(field) {
    return galatValidasi.find(
      (item) => item.field.toLowerCase() === field.toLowerCase()
    )?.pesan
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto' }}>
      <h1>Daftar Mahasiswa</h1>

      <button onClick={bukaForm}>
        Tambah Mahasiswa
      </button>

      {pesanSukses && (
        <p style={{ color: 'green' }}>{pesanSukses}</p>
      )}

      {formTerbuka && (
        <form
          onSubmit={kirimForm}
          style={{
            border: '1px solid #ccc',
            padding: 20,
            marginTop: 20,
            borderRadius: 8,
          }}
        >
          <h2>Form Tambah Mahasiswa</h2>

          <label>NIM</label>
          <input
            name="nim"
            value={form.nim}
            onChange={ubahForm}
            placeholder="Contoh: H24001"
          />
          {pesanField('Nim') && (
            <p style={{ color: 'crimson' }}>{pesanField('Nim')}</p>
          )}

          <br />

          <label>Nama</label>
          <input
            name="nama"
            value={form.nama}
            onChange={ubahForm}
            placeholder="Nama mahasiswa"
          />
          {pesanField('Nama') && (
            <p style={{ color: 'crimson' }}>{pesanField('Nama')}</p>
          )}

          <br />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={ubahForm}
            placeholder="nama@email.com"
          />
          {pesanField('Email') && (
            <p style={{ color: 'crimson' }}>{pesanField('Email')}</p>
          )}

          <br />

          <label>Program Studi</label>
          <select
            name="program_studi_id"
            value={form.program_studi_id}
            onChange={ubahForm}
          >
            <option value="">Pilih Program Studi</option>

            {programStudi.map((prodi) => (
              <option key={prodi.id} value={prodi.id}>
                {prodi.nama} ({prodi.kode})
              </option>
            ))}
          </select>
          {pesanField('ProgramStudiID') && (
            <p style={{ color: 'crimson' }}>
              {pesanField('ProgramStudiID')}
            </p>
          )}

          <br />

          <label>Angkatan</label>
          <input
            type="number"
            name="angkatan"
            value={form.angkatan}
            onChange={ubahForm}
            placeholder="Contoh: 2024"
          />
          {pesanField('Angkatan') && (
            <p style={{ color: 'crimson' }}>{pesanField('Angkatan')}</p>
          )}

          <br />

          <label>IPK</label>
          <input
            type="number"
            name="ipk"
            value={form.ipk}
            onChange={ubahForm}
            min="0"
            max="4"
            step="0.01"
            placeholder="Contoh: 3.50"
          />
          {pesanField('Ipk') && (
            <p style={{ color: 'crimson' }}>{pesanField('Ipk')}</p>
          )}

          {galatUmum && (
            <p style={{ color: 'crimson' }}>{galatUmum}</p>
          )}

          <br />

          <button type="submit" disabled={sedangMenyimpan}>
            {sedangMenyimpan ? 'Menyimpan...' : 'Simpan Mahasiswa'}
          </button>

          <button
            type="button"
            onClick={() => setFormTerbuka(false)}
            style={{ marginLeft: 8 }}
          >
            Batal
          </button>
        </form>
      )}

      <br />

      <input
        type="search"
        placeholder="Cari nama atau NIM"
        value={cari}
        onChange={(peristiwa) => {
          setHalaman(1)
          setCari(peristiwa.target.value)
        }}
      />

      {sedangMemuat && <p>Memuat data</p>}

      {pesanGalat && (
        <p style={{ color: 'crimson' }}>{pesanGalat}</p>
      )}

      {sedangMemuat === false && daftar.length === 0 && (
        <p>Data tidak ditemukan</p>
      )}

      <table border="1" cellPadding="8" style={{ width: '100%', marginTop: 16 }}>
        <thead>
          <tr>
            <th>NIM</th>
            <th>Nama</th>
            <th>Angkatan</th>
            <th>IPK</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
        {daftar.map((mahasiswa) => (
            <tr key={mahasiswa.id}>
            <td>{mahasiswa.nim}</td>
            <td>{mahasiswa.nama}</td>
            <td>{mahasiswa.angkatan}</td>
            <td>{mahasiswa.ipk}</td>
            <td>
                <button
                onClick={() => konfirmasiHapus(mahasiswa)}
                style={{
                    backgroundColor: 'crimson',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    cursor: 'pointer',
                }}
                >
                Hapus
                </button>
            </td>
            </tr>
        ))}
        </tbody>
      </table>

      {meta && (
        <div style={{ marginTop: 16 }}>
          <button
            onClick={() => setHalaman(halaman - 1)}
            disabled={halaman <= 1}
          >
            Sebelumnya
          </button>

          <span style={{ margin: '0 12px' }}>
            Halaman {meta.halaman} dari {meta.total_halaman}
          </span>

          <button
            onClick={() => setHalaman(halaman + 1)}
            disabled={meta.halaman >= meta.total_halaman}
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  )
}
