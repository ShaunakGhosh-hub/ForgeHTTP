export default function parseRequest(rawHeaders) {
  const lines = rawHeaders.split("\r\n");

  const requestLine = lines[0];// 1. Validate the request line

  if (!requestLine) {throw new Error("Missing request line");}

  const parts = requestLine.split(" ");

  if (parts.length !== 3) {throw new Error("Malformed request line");}

  const [method, path, version] = parts; // equivalent to const method = parts[0];const path = parts[1];const version = parts[2];

  // HTTP method must be a valid token.
  if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(method)) {//all the characters that can be in the header name
    throw new Error("Invalid HTTP method");
  }

  if (!path || !path.startsWith("/")) {
    throw new Error("Invalid request target");
  }

  if (version !== "HTTP/1.1") {
    throw new Error("Unsupported HTTP version");
  }

  // 2. Parse and validate headers
  const headers = {};

  for (const line of lines.slice(1)) {
    const colonIndex = line.indexOf(":");

    if (colonIndex <= 0) {
      throw new Error("Malformed header");
    }

    const name = line.slice(0, colonIndex);
    const value = line.slice(colonIndex + 1).trim();

    // Header names must contain valid token characters.
    if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(name)) {
      throw new Error("Invalid header name");
    }

    const lowerName = name.toLowerCase();

    // Never silently overwrite duplicate Content-Length.
    if (
      lowerName === "content-length" &&
      headers[lowerName] !== undefined
    ) {
      throw new Error("Duplicate Content-Length");
    }

    headers[lowerName] = value;
  }

  // HTTP/1.1 requires a Host header.
  if (!headers.host) {
    throw new Error("Missing Host header");
  }

  return {method,path,version,headers};
}




// export default function parseRequest(rawReq){
//     const lines = rawReq.split("\r\n")
//     const reqLine = lines[0];
//     const parts = reqLine.split(" ")
//     if(parts.length !== 3){
//         throw new Error("Invalid HTTP request line")
//     }
//     const method = parts[0];
//     const path = parts[1];
//     const version = parts[2];

//     const headers = {};

//     for( var i = 1 ;i < lines.length ; i++){
//         const line = lines[i];
//         if(line===""){
//             break;
//         }
//         const colIndex = line.indexOf(":")
//         if(colIndex === -1){
//             throw new Error("Invalid HTTP header")
//         }
//         const name = line.slice(0,colIndex).trim().toLowerCase();
//         const val =line.slice(colIndex+1).trim();

//         headers[name] = val;
//     }
//     return {method,path,version,headers};
// }


///^[A-Za-z]+$/  => Accept a string containing only English letters, with at least one letter.