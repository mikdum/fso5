import axios from 'axios'
const baseUrl = '/api/login'

const login = async credentials => {
  // console.log("🚀 ~ login ~ credentials:", credentials)
  
  const response = await axios.post(baseUrl, credentials)

  // console.log("🚀 ~ login ~ response.data:", response.data)



  return response.data
}
const setTestUser = async credentials => {
  // console.log("🚀 ~ login ~ credentials:", credentials)
  
  const response = await axios.post(baseUrl, credentials)

  // console.log("🚀 ~ login ~ response.data:", response.data)



  return response.data
}

export default { login,setTestUser }