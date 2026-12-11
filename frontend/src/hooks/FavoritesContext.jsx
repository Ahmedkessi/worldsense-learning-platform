// src/hooks/FavouritesContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { load, save } from "../utils/helpers";

const favouritesContext = createContext();

export default function FavouritesProvider({ children }) {
  const [favouriteCountries, setFavouriteCountries] = useState(() => {
    const v = load("favouritesView", []);
    return Array.isArray(v) ? v : [];
  });
  const [ques, setQues] = useState(() => {
    const v = load("lessonQuizes", {});
    return v && typeof v === "object" ? v : {};
  });

  useEffect(() => { save("favouritesView", favouriteCountries); }, [favouriteCountries]);
  useEffect(() => { save("lessonQuizes", ques); }, [ques]);

  const value = useMemo(() => ({ favouriteCountries, setFavouriteCountries, ques, setQues }), [favouriteCountries, ques]);
  return <favouritesContext.Provider value={value}>{children}</favouritesContext.Provider>;
}

function useFavourites() {
  const context = useContext(favouritesContext);
  if (context === undefined) throw new Error("This context was used outside FavouritesProvider!");
  return context;
}

export { useFavourites };













//---------------------------------------------------------------------
// import { createContext, useContext, useEffect, useState } from "react";

// const favouritesContext = createContext();


// export default function FavouritesProvider({children}) {
    
//     const [favouriteCountries, setFavouriteCountries] = useState(() => {
//     const stored = localStorage.getItem("favouritesView");
//     return stored ? JSON.parse(stored) : [];
//     });


//     const [ques, setQues] = useState(()=> {
//         const stored = localStorage.getItem("lessonQuizes");
//         if(stored === `undefined`) return {};
//         return stored ? JSON.parse(stored) : {};
//     })

//     useEffect(() => {
//         localStorage.setItem("favouritesView", JSON.stringify(favouriteCountries));
//     }, [favouriteCountries]);

//     useEffect(() => {
//         localStorage.setItem("lessonQuizes", JSON.stringify(ques));
//     }, [ques]);


//     return(
//         <favouritesContext.Provider value={{favouriteCountries, setFavouriteCountries, ques, setQues}}>
//             {children}
//         </favouritesContext.Provider>
//     )

// }




// function useFavourites() {
//     const context = useContext(favouritesContext)
//     if(context === undefined) throw new Error(`This context was used outside FavouritesProvider!`)
//     return context;
// }


// export {useFavourites}

