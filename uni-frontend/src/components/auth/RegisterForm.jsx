"use client"
import React, { useState } from 'react'
import axios from 'axios'
// {
//   "name": "Jane Doe",
//   "regID": "12201991",
//   "email": "jane@university.edu",
//   "password": "strongPassword123",
//   "otp": "459812",
//   "role": "student"
// }
export default function RegisterForm() {
    const [name , setName] = useState("")
    const [regID , setRegID] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [otp , setOtp] = useState("")
    const [role , setRole] = useState("student")

    const sendOtp = async () =>{
        const response = await axios.post('/api/v1/auth/otp' ,{
            email : email 
        })
        console.log(response) 
    }

    const handleSubmit = async (e) => {
    // 1. Prevent the page from refreshing on submit
    e.preventDefault(); 
    
    try {
      // 2. Based on your previous next.config.js, use the correct proxied path
      const response = await axios.post('/api/v1/auth/register', { 
        name : name ,
        regID : regID ,
        email: email, 
        password: password , 
        otp : otp ,
        role : role  
      });
      console.log("Success:", response.data);
    } catch (error) {
      console.error("Login Error:", error.response?.data || error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      
      <input 
        type="text" 
        placeholder="Name"
        value={name} 
        onChange={(e) => setName(e.target.value)} 
      />
      
      <input 
        type="number" 
        placeholder="RegID"
        value={regID} 
        onChange={(e) => setRegID(e.target.value)} 
      />
      
      <input 
        type="email" 
        placeholder="Email"
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
      />
      <input 
        type="password" 
        placeholder="Password"
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
      />
      <button onClick={sendOtp}>Send OTP</button>
      <input 
        type="number" 
        placeholder="Otp"
        value={otp} 
        onChange={(e) => setOtp(e.target.value)} 
      />
 
      <button type='submit'>Register</button>
    </form>
  )
}
