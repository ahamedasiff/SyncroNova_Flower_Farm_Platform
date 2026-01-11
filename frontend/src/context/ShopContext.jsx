import { createContext, useEffect, useState } from "react";
// import { products } from "../assets/assets";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContxt = createContext();

export const ShopContextProvider = (props) => {

    const currency = '$'
    const delivery_fee = 10
    const backendUrl = import.meta.env.VITE_BACKEND_URL
    const [search, setSearch] = useState('')
    const [showSearch, setShowSearch] = useState(false)
    const [ cartItems, setCartItems ] = useState({})
    const [products, setProducts] = useState([])
    const [token, setToken] = useState('')
    const navigate = useNavigate()

    const addToCart = async (itemId, size) => {

        if(!size){
            toast.error('Please select a product size')
            return
        }

        let cartData = structuredClone(cartItems)

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1
            } else {
                cartData[itemId][size] = 1
            }
        } else {
            cartData[itemId] = {}
            cartData[itemId][size] = 1
        }

        setCartItems(cartData)
    
        if (token) {
            try {
            
                await axios.post(backendUrl + '/api/cart/add', {itemId, size},{headers:{token}})

            } catch (error) {
                console.log(error);
                toast.error(error.message)
            }
        }  
    }

    const getCartCount = () => {
        let totalCount = 0
        for (const items in cartItems) {
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0)  {
                        totalCount += cartItems[items][item]
                    }
                } catch (error) {
                    
                }
            }
        }
        return totalCount
    }

    const updateQuantity = async (itemId, size, quantity) => {
        let cartData = structuredClone(cartItems)

        cartData[itemId][size] = quantity

        setCartItems(cartData)

        if(token) {
            try {
                await axios.post(backendUrl + '/api/cart/update', {itemId, size, quantity}, {headers: {token}})
            } catch (error) {
                console.log(error);
                toast.error(error.message)
            }
        }

    }

//     const getCartAmount = () => {
//     let totalAmount = 0;

//     for (const productId in cartItems) {
//         const product = products.find(p => p._id === productId);

//         // Skip if product not found
//         if (!product) continue;

//         for (const size in cartItems[productId]) {
//             const quantity = cartItems[productId][size];
//             if (quantity > 0) {
//                 totalAmount += product.price * quantity;
//             }
//         }
//     }

//     return totalAmount;
// };


    const getCartAmount = () => {
        let totalAmount = 0
        for (const items in cartItems) {
            let itemInfo = products.find(product => product._id === items)
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalAmount += itemInfo.price * cartItems[items][item]
                    }
                } catch (error) {
                    console.log(error);
                    toast.error(error.message)
                }
            }
        }
        return totalAmount;
    }

    const getUserCart = async ( token ) => {
        try {
            const response = await axios.post(backendUrl + '/api/cart/get',{}, {headers:{token}})
            console.log(response.data.cartData);
            
            if (response.data.success) {
                setCartItems(response.data.cartData)
                console.log("Cart Items set:", response.data.cartData)

            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
    }

    // useEffect(() => {
    //     getProductData()
    // },[])

    // useEffect(() => {
    //     if (!token && localStorage.getItem('token')) {
    //         setToken(localStorage.getItem('token'))
    //         getUserCart(localStorage.getItem('token'))
    //     }
    // },[])


    // const getProductData = async () => {
    //     try {
    //         const response = await axios.get(backendUrl + '/api/product/list')

    //     if (response.data.products) {
    //         setProducts(response.data.products)
    //     } else {
    //         toast.error(response.data.message)
    //     }
            
    //     } catch (error) {
    //         console.log(error);
    //         toast.error(error.message)
    //     }
    // }

    const contextValue = {
        // Define any state or functions you want to provide to the context
        products, currency, delivery_fee, search, 
        setSearch, showSearch, setShowSearch, cartItems, 
        addToCart, getCartCount, updateQuantity, getCartAmount,
        navigate, backendUrl, setToken, token, setCartItems
    };

    return (
        <ShopContxt.Provider value={contextValue}>
            {props.children}
        </ShopContxt.Provider>
    );
}