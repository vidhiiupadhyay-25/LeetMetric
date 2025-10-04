//when whole dom is loaded then only this func is executed so we out event listener
document.addEventListener("DOMContentLoaded",function(){
   
    const searchButton = document.getElementById("search-btn");
    const usernameInput = document.getElementById("user-input");
    const statsContainer = document.querySelector(".stats-container");
    const easyProgressCircle = document.querySelector(".easy-progress")
    const mediumProgressCircle = document.querySelector(".medium-progress")
    const hardProgressCircle = document.querySelector(".hard-progress")
    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const hardLabel = document.getElementById("hard-label");
    const cardStatsContainer = document.querySelector(".stats-cards")

    //check if entered username is valid or not (return true or false)
    function validateUsername(username) {
        if(username.trim() == "") {
            alert("username cannot be empty!");
            return false;
        }
        const regex = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/; //regular expression to match username, It helps prevent bugs or invalid API calls (like LeetCode rejecting an invalid username), also if username follows rules
        const isMatching = regex.test(username); //true or false
        if(!isMatching) {
            alert("Invalid username")
        }
        return isMatching;
    }

    // fetching username details , therefore asyn function
    async function fetchUserDetails(username) {
        //if correct network call then -> try block
        try {
            //whenever we click on search it shows searching and gets disable ->
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;

            //prepare api url endpoint
            const proxyurl = 'https://cors-anywhere.herokuapp.com/' // our api url is not working therefore we are using proxy url (nb) -> search for cors anywhere demo server
            const targeturl = 'https://leetcode.com/graphql/' 
            //creates headers (specifies we are sending req as JSON)
            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");

            //prepares graphql query
            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            })

            //setup fetch options
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
                redirect: "follow"
            };

            //marked await because it is async operation; fetching of url and passing options in fetch
            //call api with fetch
            const response = await fetch(proxyurl+targeturl, requestOptions); //concatenated url = targeturl + proxyurl


            // if response does not give 'ok' status then throw error
            if(!response.ok) {
                throw new Error("unable to fetch user details")
            }
            //if no error fetch data
            const parseddata = await response.json(); 
            console.log("logging data:", parseddata); //in console

            displayuserdata(parseddata);
        }
        //if there is error -> 
        catch(error) {
            statsContainer.innerHTML = '<p>No data found</p>'
        }
        finally {
            searchButton.textContent = "Search";
            searchButton.disabled = false;
        }
    }
    //func to update progress in circles ->
    function updateprogress(solved, total, label, circle) { // how many solved? , total quest?, in which label and circle we want to change?
        const progressdegree = (solved/total)*100;
        circle.style.setProperty("--progress-degree", `${progressdegree}%`); //we have set the variable to the percentage we got
        label.textContent = `${solved}/${total}`;
    }

    //function to show data on our UI ->
    function displayuserdata(parseddata) {
        //total questions ->
        const totalques = parseddata.data.allQuestionsCount[0].count;
        const totaleasyques = parseddata.data.allQuestionsCount[1].count;
        const totalmediumques = parseddata.data.allQuestionsCount[2].count;
        const totalhardques = parseddata.data.allQuestionsCount[3].count;

        // total solved questions by user
        const solvedtotalquest = parseddata.data.matchedUser.submitStats.acSubmissionNum[0].count;
        const solvedtotaleasyquest = parseddata.data.matchedUser.submitStats.acSubmissionNum[1].count;
        const solvedtotalmediumquest = parseddata.data.matchedUser.submitStats.acSubmissionNum[2].count;
        const solvedtotalhardquest = parseddata.data.matchedUser.submitStats.acSubmissionNum[3].count;
        
        updateprogress(solvedtotaleasyquest,totaleasyques,easyLabel,easyProgressCircle)
        updateprogress(solvedtotalmediumquest,totalmediumques,mediumLabel,mediumProgressCircle)
        updateprogress(solvedtotalhardquest,totalhardques,hardLabel,hardProgressCircle)
                
        //creating card for displaying data in card (we wrote in html to display card data using js)
        //creating array -> card data of 4 objects showing submissions
        const carddata = [
            {label: "overall submissions", value:parseddata.data.matchedUser.submitStats.totalSubmissionNum[0].submissions },
            {label: "overall easy submissions", value:parseddata.data.matchedUser.submitStats.totalSubmissionNum[1].submissions },
            {label: "overall medium submissions", value:parseddata.data.matchedUser.submitStats.totalSubmissionNum[2].submissions },
            {label: "overall hard submissions", value:parseddata.data.matchedUser.submitStats.totalSubmissionNum[3].submissions }
        ];
        
        cardStatsContainer.innerHTML = carddata.map(
            data =>
                    `<div class="card">
                    <h4>${data.label}</h4>
                    <p>${data.value}</p>
                    </div>`
        ).join("")
    }
    
    //adding click event listener on search button -> 
    searchButton.addEventListener('click', function() {
        const username = usernameInput.value; //fetch written username
        console.log("loggin username:", username)
        if(validateUsername(username)) {
            //is true then we can call data of leetcode of correct username
            fetchUserDetails(username);
        }
    })
})