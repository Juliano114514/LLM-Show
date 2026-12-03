package com.tencent.qqshow.data
{
   import com.tencent.qqshow.core.View;
   
   public interface IModel
   {
      
      function initialize(param1:*) : void;
      
      function serialize(param1:View) : *;
      
      function deserialize(param1:*, param2:Class = null, param3:Function = null) : View;
   }
}

