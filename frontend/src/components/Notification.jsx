const Notification = ({ message }) => {


  if (!message) {
    return null
  }
  const colorMap = {
    error: "red",
    success: "green",
    info: "gray",
  };

  const style={borderStyle: 'solid', background:`LightGray`,color:colorMap[message.type]}

  return (
    <div style={style}>
      {message.text}
    </div>
  )



}

export default Notification