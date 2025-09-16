'use client'

import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';
import { FiFacebook } from 'react-icons/fi';
import { 
  Button, 
  Checkbox, 
  Label, 
  TextInput 
} from 'flowbite-react';

import { Loader } from '@/components';

const SignIn = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState()
  const [password, setPassword] = useState()
  const [checkUserLogin, setCheckUserLogin] = useState(true)
  const router = useRouter()
  const session = useSession()
  const searchParams = useSearchParams();
  
  const submitHandler = async (e)=>{
    setIsLoading(true)
    e.preventDefault()
    const response = await signIn('credentials', {
      email ,
      password,
      callbackUrl: '/'
    })
  }
  useEffect(() => {
    if(session && session.status === 'authenticated'){
      setIsLoading(false)
      setCheckUserLogin(false);
      router.push("/home");
    } else {
      setCheckUserLogin(false);
    }
  }, [session, router]);
  return (
    <div className='m-24 bg-white p-10 rounded-md shadow-md'>
        <form 
          onSubmit={submitHandler}
          className="flex max-w-2xl flex-col gap-4 "
        >
          <div>
            <div className="mb-2 block">
              <Label
                htmlFor="email"
                value="Your email"
              />
            </div>
            <TextInput
              id="email"
              placeholder="email@user.com"
              required
              type="email"
              onChange={(e)=>setEmail(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label
                htmlFor="password1"
                value="Your password"
              />
            </div>
            <TextInput
              id="password"
              required
              type="password"
              placeholder='Enter Password'
              onChange={(e)=>{setPassword(e.target.value)}}
            />
          </div>
          {/* <div className="flex justify-between "> */}
            <div>
              <Checkbox id="remember" className=' mr-2'/>
              <Label htmlFor="remember">
                Remember me
              </Label>
            </div>
            {/* <div>
              <Link
                className="text-cyan-600 underline"
                href="/sign-up"
              >
                <p>
                  Signup
                </p>
              </Link>
            </div> */}
          {/* </div> */}
          <Button type="submit">
            {isLoading ? <Loader width='25' />
            : "Sign in"}
          </Button>
        </form>
        <div className='flex flex-col justify-center mt-3 items-center'>
          <p>
            Sign In with:
          </p>
            <div className='flex gap-3'>
              <Button
                outline
                pill
                // onClick={() => signIn("google")}
              >
                  <FcGoogle size={24}/>
              </Button>

              <Button
                outline
                pill
                // onClick={() => signIn("facebook")}
              >
                  <FiFacebook size={24}/>
              </Button>
            </div>
        </div>
      </div>
  )
}

export default SignIn