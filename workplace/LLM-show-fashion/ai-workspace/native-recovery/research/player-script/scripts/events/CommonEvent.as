package events
{
   import flash.events.Event;
   
   public class CommonEvent extends Event
   {
      
      public static const INIT_CLOTHES:String = "initClothes";
      
      public static const CHANGE_CLOTHES:String = "changeClothes";
      
      public static const BTN_CLICKED:String = "btnClicked";
      
      public static const UPDATE_CLOTHES_POS:String = "updateClothesPos";
      
      private var _data:Object;
      
      public function CommonEvent(param1:String, param2:Object = null)
      {
         super(param1);
         this._data = param2;
      }
      
      public function get data() : Object
      {
         return this._data;
      }
   }
}

