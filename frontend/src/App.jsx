 import { Route, Routes } from "react-router";
 import Navbar from "./components/Navbar";
 import Homepage from "./pages/Homepage";
 import Moviepage from "./pages/Moviepage";
 import SignIn from "./pages/SignIn";
 import SignUp from "./pages/SignUp";
 import SearchPage from "./pages/SearchPage"; 
 import {Toaster} from "react-hot-toast"
 import { useAuthStore } from "./store/authStore";
 import { useEffect } from "react";
// import AIRecommendations from "./pages/AIRecommendations";
 import Footer from "./components/Footer";
 const App = () => {
 const {fetchUser, fetchingUser} = useAuthStore();

   useEffect(() => {
     fetchUser()
   }, [fetchUser])

   if(fetchingUser){
     return <p className="text-[#ff9900] flex items-center justify-center mt-50">Loading...</p>
   }
   return (
     <div>
        <Toaster />
        <Navbar />
        
        <Routes>
         <Route path={"/"} element={<Homepage />} />
         <Route path={"/movie/:id"} element={<Moviepage />} />
         <Route path={"/search"} element={<SearchPage />} />
         <Route path={"/signin"} element={<SignIn />} />
         <Route path={"/signup"} element={<SignUp />} />
         {/*<Route path={"/ai-recommendations"} element={<AIRecommendations />} />  */}
       </Routes>  
       <Footer /> 
     </div>
   );
 };

 export default App;
