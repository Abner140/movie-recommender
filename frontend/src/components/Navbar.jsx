 import { HelpCircle, LogOut, Search, Settings } from "lucide-react";
 import Logo from "../assets/logo.png";
 import { Link, useNavigate } from "react-router";
 import { useAuthStore } from "../store/authStore";
 import { useState } from "react";
 import { toast } from "react-hot-toast";

 const Navbar = () => {
    const { user, logout } = useAuthStore();
    const [showMenu, setShowMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();
    const avatarUrl = user
      ? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
          user.username
        )}`
      : "";
    const handleLogout = async () => {
      const { message } = await logout();
      toast.success(message);
      setShowMenu(false);
    };
    const handleSearch = (e) => {
      // Allow click event or Enter key
      if ((e.type === "click" || e.key === "Enter") && searchQuery.trim()) {
        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchQuery("");
      }
    };
  return (
     <nav className="bg-black text-gray-200 flex justify-between items-center p-4 h-20 text-sm md:text-[15px] font-medium text-nowrap">
        <Link to={"/"}>
         <img
           src={Logo}
           alt="Logo"
           className="w-24 cursor-pointer brightness-125"
         />
       </Link> 
       <ul className="hidden xl:flex space-x-6">
        <Link to={"/"}><li className="cursor-pointer hover:text-[#FF9900]">Home</li></Link> 
         <a href="#bas"><li className="cursor-pointer hover:text-[#FF9900]">Tv Shows</li></a>
         <a href="#bas"><li className="cursor-pointer hover:text-[#FF9900]">Movies</li></a>
         <li className="cursor-pointer hover:text-[#FF9900]">Anime</li>
         <li className="cursor-pointer hover:text-[#FF9900]">Games</li>
         <li className="cursor-pointer hover:text-[#FF9900]">New & Popular</li>
         <li className="cursor-pointer hover:text-[#FF9900]">Upcoming</li>
       </ul>
        <div className="flex items-center space-x-4 relative">
         <div className="relative hidden md:inline-flex">
           <input
             type="text"
             className="bg-[#333333] px-4 py-2 rounded-full min-w-72 pr-10 outline-none"
             placeholder="Search movies..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             onKeyDown={handleSearch}
           />
            <button className="cursor-pointer hover:text-[#FF9900] active:scale-95 transition-transform duration-200" onClick={handleSearch}>
              <Search className="absolute top-2 right-4 w-5 h-5" />
            </button>
         </div>
          
         {!user ? (
           <Link to={"/signin"}>
             <button className="border border-[#333333] py-2 px-4 cursor-pointer hover:bg-[#ff9900] hover:border-[#ff9900] rounded text-white text-sm md:text-base active:scale-95 transition-transform duration-200">
               Sign In
             </button>
           </Link>
         ) : (
           <div className="text-white">
             <img
               src={avatarUrl}
               alt=""
               className="w-10 h-10 rounded-full border-2 border-[#e50914] cursor-pointer"
               onClick={() => setShowMenu(!showMenu)}
             />
             {showMenu && (
               <div className="absolute right-0 mt-2 w-64 bg-[#232323] bg-opacity-95 rounded-lg z-50 shadow-lg py-4 px-3 flex flex-col gap-2 border border-[#333333]">
                 <div className="flex flex-col items-center mb-2">
                   <span className="text-white font-semibold text-base">
                     {user.username}
                   </span>
                   <span className="text-xs text-gray-400">{user.email}</span>
                 </div>
                 <button className="flex items-center px-4 py-3 rounded-lg text-white bg-[#181818] hover:bg-[#1d1c1c] gap-3 cursor-pointer">
                   <HelpCircle className="w-5 h-5" />
                   Help Center
                 </button>
                 <button className="flex items-center px-4 py-3 rounded-lg text-white bg-[#181818] hover:bg-[#1d1c1c] gap-3 cursor-pointer">
                   <Settings className="w-5 h-5" />
                   Settings
                 </button>
                 <button
                   onClick={handleLogout}
                   className="flex items-center px-4 py-3 rounded-lg text-white bg-[#181818] hover:bg-[#1d1c1c] gap-3 cursor-pointer"
                 >
                   <LogOut className="w-5 h-5" />
                   Log Out
                 </button>
               </div>
             )}
           </div>
         )}
       </div> 
     </nav>
   );
 };

 export default Navbar;
