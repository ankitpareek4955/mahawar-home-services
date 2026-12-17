import axios from "axios";

export const BACKEND_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    "http://localhost:5000"
)
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

const API_URL = `${BACKEND_BASE_URL}/api`;

export const TOKEN_STORAGE_KEY = "mhsAuthToken";

const axiosInstance = axios.create({
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach Bearer token if stored (helps cross-origin mobile browsers alongside httpOnly cookie)
axiosInstance.interceptors.request.use((config) => {
    try {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch {
        // ignore storage errors
    }
    return config;
});

// User Registration API
export const register = async (userData) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/users/register`, userData);
        if (response.data?.token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
        }
        return response.data;
    } catch (error) {
        throw error.response?.data || { msg: error.message };
    }
};

// User Login API
export const login = async (userData) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/users/login`, userData);
        if (response.data?.token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
        }
        return response.data;
    } catch (error) {
        throw error.response?.data || { msg: error.message };
    }
};

// Get User Details API
export const getUserDetails = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/users/user`);
        const data = response.data;
        if (data?.user) {
            data.user.cart = Array.isArray(data.user.cart) ? data.user.cart : [];
        }
        return data;
    } catch (error) {
        throw error.response?.data || { msg: error.message };
    }
};

// User Logout API
export const logout = async () => {
    try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        await axiosInstance.post(`${API_URL}/users/logout`);
    } catch (error) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
};

// Services API
export const getServices = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/services`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getServiceDetails = async (serviceName) => {
    try {
        const response = await axiosInstance.get(
            `${API_URL}/services/${encodeURIComponent(serviceName)}/details`
        );
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

// Cart APIs
export const updateUserCart = async (cartItems) => {
    try {
        if (!Array.isArray(cartItems)) {
            throw new Error("Cart items should be an array");
        }
        const processedItems = cartItems.map((item) => ({
            service: item._id,
            quantity: parseInt(item.quantity, 10) || 1,
            title: item.title,
            OurPrice: parseFloat(item.OurPrice || 0),
            total: parseFloat(item.OurPrice || 0) * (parseInt(item.quantity, 10) || 1),
            category: item.category || "",
            type: item.type || "",
            time: item.time || "",
            MRP: parseFloat(item.MRP || 0),
            description: Array.isArray(item.description) ? item.description : [],
            image: item.image || "",
        }));

        const response = await axiosInstance.put(`${API_URL}/users/cart`, processedItems);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getUserCart = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/users/cart`);
        const data = response.data;
        return Array.isArray(data.cart) ? data.cart : [];
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const clearUserCart = async () => {
    try {
        const response = await axiosInstance.delete(`${API_URL}/users/cart`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

// Booking & Payment APIs
export const getBookingConfig = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/bookings/config`);
        return response.data;
    } catch {
        return { razorpayEnabled: false, razorpayKeyId: null };
    }
};

export const createQuickBooking = async (bookingPayload) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/bookings`, bookingPayload);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: error.message };
    }
};

export const getMyBookings = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/bookings/my`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const createRazorpayOrder = async (orderData) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/razorpay/create-order`, orderData);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: error.message };
    }
};

export const verifyRazorpayPayment = async (paymentData) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/razorpay/verify-payment`, paymentData);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: error.message };
    }
};

export const getUserBookings = async (userId) => {
    try {
        const response = await axiosInstance.get(`${API_URL}/bookings/my`);
        return response.data;
    } catch {
        const response = await axiosInstance.get(`${API_URL}/razorpay/bookings/${userId}`);
        return response.data;
    }
};

// Admin APIs
export const getDashboardStats = async (timeRange = "all") => {
    try {
        const response = await axiosInstance.get(`${API_URL}/admin/dashboard/stats`, {
            params: { timeRange },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getAdminServices = async () => {
    try {
        const response = await axiosInstance.get(`${API_URL}/admin/services`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const createService = async (formData) => {
    try {
        const response = await axiosInstance.post(`${API_URL}/admin/services/`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const updateService = async (id, formData) => {
    try {
        const headers =
            formData instanceof FormData
                ? { "Content-Type": "multipart/form-data" }
                : { "Content-Type": "application/json" };
        const response = await axiosInstance.put(`${API_URL}/admin/services/${id}`, formData, {
            headers,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const toggleServiceAvailability = async (id) => {
    try {
        const response = await axiosInstance.patch(`${API_URL}/admin/services/${id}/toggle`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const deleteService = async (id) => {
    try {
        const response = await axiosInstance.delete(`${API_URL}/admin/services/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getServiceDetailsById = async (serviceId) => {
    try {
        const response = await axiosInstance.get(`${API_URL}/admin/servicedetails/${serviceId}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const createSubcategory = async (serviceId, formData) => {
    const response = await axiosInstance.post(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const updateSubcategory = async (serviceId, subcategoryName, formData) => {
    const response = await axiosInstance.put(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const deleteSubcategory = async (serviceId, subcategoryName) => {
    const response = await axiosInstance.delete(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}`
    );
    return response.data;
};

export const createServiceType = async (serviceId, subcategoryName, formData) => {
    const response = await axiosInstance.post(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const updateServiceType = async (serviceId, subcategoryName, typeKey, formData) => {
    const response = await axiosInstance.put(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types/${typeKey}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const deleteServiceType = async (serviceId, subcategoryName, typeKey) => {
    const response = await axiosInstance.delete(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types/${typeKey}`
    );
    return response.data;
};

export const createCategory = async (serviceId, subcategoryName, typeName, formData) => {
    const response = await axiosInstance.post(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types/${typeName}/categories`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const updateCategory = async (serviceId, subcategoryName, typeName, categoryId, formData) => {
    const response = await axiosInstance.put(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types/${typeName}/categories/${categoryId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const deleteCategory = async (serviceId, subcategoryName, typeName, categoryId) => {
    const response = await axiosInstance.delete(
        `${API_URL}/admin/servicedetails/${serviceId}/subcategories/${subcategoryName}/types/${typeName}/categories/${categoryId}`
    );
    return response.data;
};

export const createServiceDetail = async (serviceId, formData) => {
    const response = await axiosInstance.post(
        `${API_URL}/admin/services/${serviceId}/details`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const updateServiceDetail = async (serviceId, detailId, formData) => {
    const response = await axiosInstance.put(
        `${API_URL}/admin/services/${serviceId}/details/${detailId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
};

export const deleteServiceDetail = async (serviceId, detailId) => {
    const response = await axiosInstance.delete(
        `${API_URL}/admin/services/${serviceId}/details/${detailId}`
    );
    return response.data;
};

export const getAllBookings = async (filters = {}) => {
    try {
        const response = await axiosInstance.get(`${API_URL}/admin/bookings`, {
            params: filters,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const updateBookingStatus = async (bookingId, status) => {
    try {
        const response = await axiosInstance.put(
            `${API_URL}/admin/bookings/${bookingId}/status`,
            { status }
        );
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};
