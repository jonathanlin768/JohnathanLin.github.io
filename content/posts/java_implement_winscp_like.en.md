---
title: "Accessing a Remote Linux Server in Java (WinSCP-Style): Run Commands, Upload, and Download Files"
date: 2020-02-20T10:32:24+08:00
draft: false
categories: ["Tech"]
---
Add this dependency to `pom.xml`:
```xml
<!-- https://mvnrepository.com/artifact/ch.ethz.ganymed/ganymed-ssh2 --> 
<dependency> 
    <groupId>ch.ethz.ganymed</groupId> 
    <artifactId>ganymed-ssh2</artifactId> 
    <version>262</version> 
</dependency>
```
Note: APIs differ across versions of this library. Here I am using version `262`.
<!--more-->
Here is the utility class:
```java
import ch.ethz.ssh2.*;

import java.io.*;

/**
 * @Author: WindyPath Blog (windypath.com)
 * @Date: 2019/11/29 15:14
 */
public class SSHUtil {

    // uploadFile to Linux

    /**
     * Upload a file to a Linux server
     * 
     * @param ip server IP address
     * @param username login username
     * @param password login password
     * @param remoteFilePath full remote target directory path
     * @param file local File object to upload
     * @return true when finished
     */
    public static boolean uploadFile(String ip, String username, String password, String remoteFilePath, File file) {

        FileInputStream input = null;
        BufferedOutputStream boutput = null;
        Connection conn = null;
        try {

            conn = new Connection(ip);
            conn.connect();
            boolean isAuthenticated = conn.authenticateWithPassword(username, password);
            if (isAuthenticated == false) {
                throw new IOException("Authentication failed.");
            }
            SCPClient scpClient = conn.createSCPClient();
            boutput = scpClient.put(file.getName(), file.length(), remoteFilePath, "0600");
            byte[] buffer = new byte[1024 * 8];
            input = new FileInputStream(file);


            int length = -1;
            while ((length = input.read(buffer)) != -1) {
                boutput.write(buffer, 0, length);
            }
            boutput.flush();

        } catch (IOException e) {
            e.printStackTrace(System.err);
        } finally {
            try {

                boutput.close();
                input.close();
                conn.close();
            } catch (IOException e) {
                e.printStackTrace(System.err);
            }
        }
        return true;
    }


  
    /**
     * Download a file from a remote server
     *
     * @param ip server IP address
     * @param username username
     * @param password password
     * @param remoteFile full path of the remote file to download
     * @param localFileName destination local file path/name
     * @return true when finished
     */
    public static boolean downloadFile(String ip, String username, String password, String remoteFile, String localFileName) {
        SCPInputStream binput = null;
        FileOutputStream output = null;
        BufferedOutputStream boutput = null;
        Connection conn = null;
        try {
            File file = new File(localFileName);
            conn = new Connection(ip);
            conn.connect();
            boolean isAuthenticated = conn.authenticateWithPassword(username, password);
            if (isAuthenticated == false) {
                throw new IOException("Authentication failed.");
            }
            SCPClient scpClient = conn.createSCPClient();
            binput = scpClient.get(remoteFile);
            output = new FileOutputStream(file);
            boutput = new BufferedOutputStream(output);
            byte[] buffer = new byte[1024 * 8];
            int length = -1;
            while ((length = binput.read(buffer)) != -1) {
                boutput.write(buffer, 0, length);
            }


        } catch (IOException e) {
            e.printStackTrace(System.err);
        } finally {
            try {
                binput.close();
                boutput.close();
                output.close();
                conn.close();
            } catch (IOException e) {
                e.printStackTrace(System.err);
            }
        }
        return true;
    }

    /**
     * Get an input stream for a remote file
     *
     * @param ip server IP address
     * @param username username
     * @param password password
     * @param remoteFile full path of the remote file
     * @return SCPInputStream for the remote file
     */
    public static SCPInputStream getRemoteFileInputStream(String ip, String username, String password, String remoteFile) {
        SCPInputStream binput = null;

        Connection conn = null;
        try {

            conn = new Connection(ip);
            conn.connect();
            boolean isAuthenticated = conn.authenticateWithPassword(username, password);
            if (isAuthenticated == false) {
                throw new IOException("Authentication failed.");
            }
            SCPClient scpClient = conn.createSCPClient();
            binput = scpClient.get(remoteFile);

        } catch (IOException e) {
            e.printStackTrace(System.err);
        }
        return binput;
    }

    /**
     * Execute a shell command on a remote server
     *
     * @param ip server IP address
     * @param username username
     * @param password password
     * @param cmd shell command to execute
     */
    public static void executeCmd(String ip, String username, String password, String cmd) {
        Connection conn = null;
        try {

            conn = new Connection(ip);
            conn.connect();
            boolean isAuthenticated = conn.authenticateWithPassword(username, password);
            if (isAuthenticated == false) {
                throw new IOException("Authentication failed.");
            }
            Session sess = conn.openSession();
            sess.execCommand(cmd + "\n");
            InputStream stdout = new StreamGobbler(sess.getStdout());
            BufferedReader br = new BufferedReader(
                    new InputStreamReader(stdout));
            while (true) {
                String line = br.readLine();
                if (line == null) {
                    break;
                }
                System.out.println(line);
            }


        } catch (IOException e) {
            e.printStackTrace(System.err);
        } finally {

            conn.close();

        }
    }

}
```

One detail to watch out for: `uploadFile()` takes a local `File` object as its last parameter, while `downloadFile()` takes a `String` for the saved local filename (remember to include the file extension).

For running commands, open a fresh `Session` for each command. A single session does not seem to handle two separate actions at once (for example, creating a new remote folder and then uploading a file into it in the same session).
