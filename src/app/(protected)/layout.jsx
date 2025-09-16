import { Navbar } from '@/components'

export default function ProtectedLayout({children}) {
  return (
    <div className='w-full'>
      <Navbar/>
      {children}
    </div>
  )
}

