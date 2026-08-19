const details = () => ({
          id: "kwYO_EdwO",
          Name: "Custom_Fix_Timestamps_MKV",
          Type: "Video",
          Operation: "Transcode",
          Description: "",
          Version: "",
          Link: ""
      });

 // eslint-disable-next-line no-unused-vars
    const plugin = (file, librarySettings, inputs, otherArguments) => {
    const importFresh = require('import-fresh');
    const library = importFresh('../methods/library.js');

        //Must return this object at some point
        const response = {
           processFile : false,
           preset : '',
           container : '.mkv',
           handbrakeMode : false,
           ffmpegMode : true,
           reQueueAfter : true,
           infoLog : '',
      
        }

        response.infoLog += "" + library.filters.filterByMedium(file,"video").note
      
        if((true &&library.filters.filterByMedium(file,"video").outcome === true) || file.forceProcessing === true){
            response.preset = '-fflags +genpts -c copy'
            response.container = '.mkv'
            response.handbrakeMode = false
            response.ffmpegMode = true
            response.processFile = true
            response.infoLog +=  "File is being transcoded using custom arguments \n"
            return response
           }else{
            response.infoLog += "File is being transcoded using custom arguments \n"
            return response
           }
      }

module.exports.details = details;
module.exports.plugin = plugin;