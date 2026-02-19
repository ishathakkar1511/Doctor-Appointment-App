import { useState } from "react";
import { createContext } from "react";
import axios from 'axios'
import { toast } from "react-toastify";


export const AdminContext = createContext()

const AdminContextProvider = (props) => {

    // state variable to store token

    const [aToken, setAToken] = useState(localStorage.getItem('aToken')?localStorage.getItem('aToken'):(''))
    const [doctors, setDoctors] = useState([])


    const backendurl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

    // Get All Doctors List

    const getAllDoctors = async () => {
        try {

            const {data} = await axios.post(backendurl + '/api/admin/all-doctors', {}, {headers: {aToken}})
            
            if(data.success) {

                setDoctors(data.doctors)
                console.log(data.doctors)

            } else {
                toast.error(data.message)
            }

        } catch (error) {

            toast.error(error.message)
            
        }
    }

    const changeAvailability = async (docId) => {
        try {

            const {data} = await axios.post(backendurl + '/api/admin/change-availability', {docId}, {headers: {aToken}})
            
            if(data.success) {

               toast.success(data.message)
               getAllDoctors() // data must update in this function too. to show updated availability.

            } else {
                toast.error(data.message)
            }

        } catch (error) {

            toast.error(error.message)
            
        }
    }

    const value = {

        aToken, setAToken,
        backendurl, doctors,
        getAllDoctors,
        changeAvailability

    }

    return (
        <AdminContext.Provider value={value}>
            {props.children}
        </AdminContext.Provider>
    )
}

export default AdminContextProvider