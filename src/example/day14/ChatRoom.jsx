    const [ isConnected , setIsConnected] = useState( false ); // 방 접속 여부
    const [ roomId , setRoomId ] = useState(''); // 입력받은 방
    const [ sender , setSender ] = useState(''); // 접속자(닉네임)
   
    // 접속 함수 --> 스프링 브로커 연결 
    const connect = ()=>{
        const client = new Client( { 
            brokerURL : "ws://localhost:8080/ws-chat" , 
            onConnect : () => { 
                setIsConnected( true ); // 1. ********* 접속 상태 변경 *******
                // ********* 2.입력받은 방제목으로 구독 *******
                client.subscribe( `/sub/chat/room/${ roomId }` , (message)=>{
                     messages.push( JSON.parse( message.body ) ); 
                    setMessages( [...messages] );      
                })
                // ********** 3. 입장메시지 발행 ********
                client.publish({
                    destination : "/pub/chat/message",
                    body: JSON.stringify( {type:'ENTER', roomId , sender ,
                         content: '', date: new Date().toLocaleTimeString() })
                });
            }
        }) // client end 
        client.activate()
        clientRef.current = client;
    }
    // 퇴장 함수
    const disconnect = ()=>{ 
        // 1. 퇴장 메시지 발행 
        clientRef.current.publish({
            destination : "/pub/chat/message", 
            body: JSON.stringify( {type:'QUIT', roomId , sender ,
                    content: '', date: new Date().toLocaleTimeString() })
        })
        // 2. 소켓 닫기 
        clientRef.current.deactivate();
        setIsConnected( false ); setMessages([]); // 상태변수 초기화
    }
    return (
        <div>
            { !isConnected ? (
                <div>
                    <input value={ roomId } placeholder="방제목/번호 입력"
                        onChange={ (e) =>{ setRoomId( e.target.value ) } } />
                    <input value={ sender } placeholder="채팅 닉네임 입력"
                        onChange={ (e) =>{ setSender( e.target.value) } } />
                    <button type="button" onClick={ connect }> 접속 </button>
                </div>
            ) : (
                <div>
                    <div>
                        <b> 방제목:{ roomId } / 접속자 : { sender } </b>
                        <button type="button" onClick={ disconnect }> 퇴장 </button>
                    </div>
                    <div>
                        {messages.map((msg) => (
                        <div >
                            {msg.type === 'TALK' ? (
                            msg.sender === sender ? (
                                /* [내가 보낸 메시지] */
                                <div>
                                <time>{msg.date}</time>
                                <p>{msg.content}</p>
                                </div>
                            ) : (
                                /* [상대방이 보낸 메시지] */
                                <div>
                                <small>{msg.sender}</small>
                                <div>
                                    <span>{msg.content}</span>
                                    <time>{msg.date}</time>
                                </div>
                                </div>
                            )
                            ) : (
                            <i>{msg.content}</i>
                            )}
                        </div>
                        ))}
                    </div>
                    <div>
                        <input value={ message } onChange={ (e)=> setMessage(e.target.value )} />
                        <button type="button" onClick={ sendMessage }> 전송 </button>
                    </div>
                </div>
            )}
        </div>
    )