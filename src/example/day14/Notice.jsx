import { useEffect, useState } from "react";

export default function Notice( props ){
    const [ notices , setNotices ] = useState([]); // 알림 목록
    
    // * 스프링 서비스에 SseEmiiiter.event().name("식별명")
    EventSource.addEventLister( '')






    return (
        <div>
            { notices.map( (notice) => {
                    <div>
                        <p> { notice.text } </p>
                        <button type>


                        </button>
                    </div>
            })}
        </div>
    )
}