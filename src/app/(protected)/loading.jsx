import { Loader } from "@/components"

const Loading = () => {
    return (
      <div className=' h-screen w-full flex justify-center items-center'>
          <Loader  width={'100'} strokeWidth='5'/>
      </div>
    )
  }
  
  export default Loading